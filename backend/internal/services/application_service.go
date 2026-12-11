package services

import (
	"errors"
	"time"

	"github.com/arm-solusi/education-aid/internal/models"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

type ApplicationService struct {
	db *gorm.DB
}

func NewApplicationService(db *gorm.DB) *ApplicationService {
	return &ApplicationService{db: db}
}

// ─── Create ───────────────────────────────────────────────────────────────────

type CreateApplicationInput struct {
	Period  string
	Profile models.StudentProfile
}

func (s *ApplicationService) Create(studentID uuid.UUID, input CreateApplicationInput) (*models.Application, error) {
	// Pastikan tidak ada pengajuan aktif di periode yang sama
	var existing models.Application
	err := s.db.Where("student_id = ? AND period = ? AND status NOT IN ?",
		studentID, input.Period, []string{"rejected"}).First(&existing).Error
	if err == nil {
		return nil, errors.New("sudah ada pengajuan aktif untuk periode ini")
	}

	app := &models.Application{
		ID:        uuid.New(),
		StudentID: studentID,
		Period:    input.Period,
		Status:    models.StatusDraft,
	}

	if err := s.db.Create(app).Error; err != nil {
		return nil, err
	}

	// Hitung auto-score
	input.Profile.ID = uuid.New()
	input.Profile.ApplicationID = app.ID
	scoring := CalculateScore(&input.Profile)

	if err := s.db.Create(&input.Profile).Error; err != nil {
		return nil, err
	}

	// Simpan assessment awal (skor otomatis)
	assessment := &models.Assessment{
		ID:            uuid.New(),
		ApplicationID: app.ID,
		AutoScore:     scoring.Score,
		AutoCategory:  scoring.Category,
		ScoreDetails:  ScoreDetailsToJSON(scoring.Details),
	}
	if err := s.db.Create(assessment).Error; err != nil {
		return nil, err
	}

	return s.GetByID(app.ID, studentID, models.RoleSiswa)
}

// ─── List ─────────────────────────────────────────────────────────────────────

type ListFilter struct {
	Status   string
	Search   string
	Page     int
	Limit    int
	UserID   uuid.UUID
	UserRole models.Role
}

func (s *ApplicationService) List(f ListFilter) ([]models.Application, int64, error) {
	if f.Page < 1 {
		f.Page = 1
	}
	if f.Limit < 1 || f.Limit > 100 {
		f.Limit = 20
	}
	offset := (f.Page - 1) * f.Limit

	q := s.db.Model(&models.Application{}).
		Preload("Student").
		Preload("Profile").
		Preload("Assessment").
		Preload("SurveyResult")

	// Siswa hanya lihat milik sendiri
	if f.UserRole == models.RoleSiswa {
		q = q.Where("student_id = ?", f.UserID)
	}

	// Operator lihat yang sudah submitted
	if f.UserRole == models.RoleOperator {
		q = q.Where("status IN ?", []string{"submitted", "under_review"})
	}

	// Asesor lihat yang under_review
	if f.UserRole == models.RoleAsesor {
		q = q.Where("status IN ?", []string{"under_review", "recommended", "rejected"})
	}

	if f.Status != "" {
		q = q.Where("status = ?", f.Status)
	}

	if f.Search != "" {
		q = q.Joins("JOIN users ON users.id = applications.student_id").
			Where("users.name ILIKE ? OR users.email ILIKE ?", "%"+f.Search+"%", "%"+f.Search+"%")
	}

	var total int64
	q.Count(&total)

	var apps []models.Application
	err := q.Order("created_at DESC").Offset(offset).Limit(f.Limit).Find(&apps).Error
	return apps, total, err
}

// ─── Get By ID ────────────────────────────────────────────────────────────────

func (s *ApplicationService) GetByID(id, requesterID uuid.UUID, role models.Role) (*models.Application, error) {
	var app models.Application
	err := s.db.
		Preload("Student").
		Preload("Profile").
		Preload("Documents").
		Preload("Assessment.Assessor").
		Preload("SurveyResult.Admin").
		First(&app, "id = ?", id).Error
	if err != nil {
		return nil, errors.New("pengajuan tidak ditemukan")
	}

	// Siswa hanya boleh lihat milik sendiri
	if role == models.RoleSiswa && app.StudentID != requesterID {
		return nil, errors.New("akses ditolak")
	}
	return &app, nil
}

// ─── Update (draft only) ──────────────────────────────────────────────────────

func (s *ApplicationService) Update(id, studentID uuid.UUID, input CreateApplicationInput) (*models.Application, error) {
	app, err := s.GetByID(id, studentID, models.RoleSiswa)
	if err != nil {
		return nil, err
	}
	if app.Status != models.StatusDraft {
		return nil, errors.New("pengajuan sudah disubmit, tidak bisa diubah")
	}

	// Update profile
	input.Profile.ApplicationID = app.ID
	scoring := CalculateScore(&input.Profile)

	if err := s.db.Where("application_id = ?", app.ID).Delete(&models.StudentProfile{}).Error; err != nil {
		return nil, err
	}
	input.Profile.ID = uuid.New()
	if err := s.db.Create(&input.Profile).Error; err != nil {
		return nil, err
	}

	// Update assessment score
	s.db.Model(&models.Assessment{}).Where("application_id = ?", app.ID).Updates(map[string]interface{}{
		"auto_score":    scoring.Score,
		"auto_category": scoring.Category,
		"score_details": ScoreDetailsToJSON(scoring.Details),
	})

	return s.GetByID(id, studentID, models.RoleSiswa)
}

// ─── Submit ───────────────────────────────────────────────────────────────────

func (s *ApplicationService) Submit(id, studentID uuid.UUID) (*models.Application, error) {
	app, err := s.GetByID(id, studentID, models.RoleSiswa)
	if err != nil {
		return nil, err
	}
	if app.Status != models.StatusDraft {
		return nil, errors.New("hanya draft yang bisa disubmit")
	}
	if app.Profile == nil {
		return nil, errors.New("lengkapi data profil sebelum submit")
	}

	now := time.Now()
	if err := s.db.Model(app).Updates(map[string]interface{}{
		"status":       models.StatusSubmitted,
		"submitted_at": &now,
	}).Error; err != nil {
		return nil, err
	}
	return s.GetByID(id, studentID, models.RoleSiswa)
}

// ─── Verify (Operator) ────────────────────────────────────────────────────────

func (s *ApplicationService) Verify(id uuid.UUID, approved bool, note string) (*models.Application, error) {
	var app models.Application
	if err := s.db.First(&app, "id = ?", id).Error; err != nil {
		return nil, errors.New("pengajuan tidak ditemukan")
	}
	if app.Status != models.StatusSubmitted {
		return nil, errors.New("hanya pengajuan dengan status 'submitted' yang bisa diverifikasi")
	}

	newStatus := models.StatusUnderReview
	if !approved {
		newStatus = models.StatusRejected
	}

	if err := s.db.Model(&app).Update("status", newStatus).Error; err != nil {
		return nil, err
	}
	return s.GetByID(id, app.StudentID, models.RoleOperator)
}

// ─── Assess (Asesor) ──────────────────────────────────────────────────────────

type AssessInput struct {
	AssessorID       uuid.UUID
	AssessorNote     string
	AssessorDecision models.AssessorDecision
}

func (s *ApplicationService) Assess(id uuid.UUID, input AssessInput) (*models.Application, error) {
	var app models.Application
	if err := s.db.First(&app, "id = ?", id).Error; err != nil {
		return nil, errors.New("pengajuan tidak ditemukan")
	}
	if app.Status != models.StatusUnderReview {
		return nil, errors.New("hanya pengajuan dengan status 'under_review' yang bisa dinilai")
	}

	newStatus := models.StatusRecommended
	if input.AssessorDecision == models.DecisionReject {
		newStatus = models.StatusRejected
	}

	now := time.Now()
	if err := s.db.Model(&models.Assessment{}).
		Where("application_id = ?", id).
		Updates(map[string]interface{}{
			"assessor_id":       input.AssessorID,
			"assessor_note":     input.AssessorNote,
			"assessor_decision": input.AssessorDecision,
			"assessed_at":       &now,
		}).Error; err != nil {
		return nil, err
	}

	if err := s.db.Model(&app).Update("status", newStatus).Error; err != nil {
		return nil, err
	}
	return s.GetByID(id, app.StudentID, models.RoleAsesor)
}

// ─── Survey (Admin) ───────────────────────────────────────────────────────────

type SurveyInput struct {
	AdminID       uuid.UUID
	CatatanSurvei string
	FinalDecision models.FinalDecision
	SurveyDate    time.Time
}

func (s *ApplicationService) Survey(id uuid.UUID, input SurveyInput) (*models.Application, error) {
	var app models.Application
	if err := s.db.First(&app, "id = ?", id).Error; err != nil {
		return nil, errors.New("pengajuan tidak ditemukan")
	}
	if app.Status != models.StatusRecommended {
		return nil, errors.New("hanya pengajuan yang direkomendasikan yang bisa disurvei")
	}

	newStatus := models.StatusApproved
	if input.FinalDecision == models.FinalRejected {
		newStatus = models.StatusRejected
	}

	survey := &models.SurveyResult{
		ID:            uuid.New(),
		ApplicationID: id,
		AdminID:       input.AdminID,
		CatatanSurvei: input.CatatanSurvei,
		FinalDecision: input.FinalDecision,
		SurveyDate:    input.SurveyDate,
	}
	if err := s.db.Create(survey).Error; err != nil {
		return nil, err
	}

	if err := s.db.Model(&app).Update("status", newStatus).Error; err != nil {
		return nil, err
	}
	return s.GetByID(id, app.StudentID, models.RoleAdmin)
}
