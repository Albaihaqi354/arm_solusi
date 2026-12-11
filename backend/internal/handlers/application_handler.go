package handlers

import (
	"net/http"
	"strconv"
	"time"

	"github.com/arm-solusi/education-aid/internal/models"
	"github.com/arm-solusi/education-aid/internal/services"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

type ApplicationHandler struct {
	appSvc *services.ApplicationService
}

func NewApplicationHandler(appSvc *services.ApplicationService) *ApplicationHandler {
	return &ApplicationHandler{appSvc: appSvc}
}

type profileInput struct {
	NIS                string                  `json:"nis"`
	Kelas              string                  `json:"kelas"`
	Alamat             string                  `json:"alamat"`
	NamaAyah           string                  `json:"nama_ayah"`
	PekerjaanAyah      string                  `json:"pekerjaan_ayah"`
	PenghasilanAyah    int                     `json:"penghasilan_ayah"`
	NamaIbu            string                  `json:"nama_ibu"`
	PekerjaanIbu       string                  `json:"pekerjaan_ibu"`
	PenghasilanIbu     int                     `json:"penghasilan_ibu"`
	JumlahTanggungan   int                     `json:"jumlah_tanggungan"`
	KondisiRumah       models.KondisiRumah     `json:"kondisi_rumah"`
	KondisiBangunan    models.KondisiBangunan  `json:"kondisi_bangunan"`
	SumberAir          models.SumberAir        `json:"sumber_air"`
	KepemilikanMotor   bool                    `json:"kepemilikan_motor"`
	KepemilikanMobil   bool                    `json:"kepemilikan_mobil"`
	MemilikiSKTM       bool                    `json:"memiliki_sktm"`
	KeteranganTambahan string                  `json:"keterangan_tambahan"`
}

type createApplicationRequest struct {
	Period  string       `json:"period" binding:"required"`
	Profile profileInput `json:"profile" binding:"required"`
}

func toProfileModel(p profileInput) models.StudentProfile {
	return models.StudentProfile{
		NIS:                p.NIS,
		Kelas:              p.Kelas,
		Alamat:             p.Alamat,
		NamaAyah:           p.NamaAyah,
		PekerjaanAyah:      p.PekerjaanAyah,
		PenghasilanAyah:    p.PenghasilanAyah,
		NamaIbu:            p.NamaIbu,
		PekerjaanIbu:       p.PekerjaanIbu,
		PenghasilanIbu:     p.PenghasilanIbu,
		JumlahTanggungan:   p.JumlahTanggungan,
		KondisiRumah:       p.KondisiRumah,
		KondisiBangunan:    p.KondisiBangunan,
		SumberAir:          p.SumberAir,
		KepemilikanMotor:   p.KepemilikanMotor,
		KepemilikanMobil:   p.KepemilikanMobil,
		MemilikiSKTM:       p.MemilikiSKTM,
		KeteranganTambahan: p.KeteranganTambahan,
	}
}

func (h *ApplicationHandler) Create(c *gin.Context) {
	var req createApplicationRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	studentID := c.MustGet("user_id").(uuid.UUID)
	app, err := h.appSvc.Create(studentID, services.CreateApplicationInput{
		Period:  req.Period,
		Profile: toProfileModel(req.Profile),
	})
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, app)
}

func (h *ApplicationHandler) List(c *gin.Context) {
	userID := c.MustGet("user_id").(uuid.UUID)
	userRole := c.MustGet("user_role").(models.Role)
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "20"))

	apps, total, err := h.appSvc.List(services.ListFilter{
		Status:   c.Query("status"),
		Search:   c.Query("search"),
		Page:     page,
		Limit:    limit,
		UserID:   userID,
		UserRole: userRole,
	})
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": apps, "total": total, "page": page, "limit": limit})
}

func (h *ApplicationHandler) GetByID(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "id tidak valid"})
		return
	}
	userID := c.MustGet("user_id").(uuid.UUID)
	userRole := c.MustGet("user_role").(models.Role)
	app, err := h.appSvc.GetByID(id, userID, userRole)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, app)
}

func (h *ApplicationHandler) Update(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "id tidak valid"})
		return
	}
	var req createApplicationRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	studentID := c.MustGet("user_id").(uuid.UUID)
	app, err := h.appSvc.Update(id, studentID, services.CreateApplicationInput{
		Period:  req.Period,
		Profile: toProfileModel(req.Profile),
	})
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, app)
}

func (h *ApplicationHandler) Submit(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "id tidak valid"})
		return
	}
	studentID := c.MustGet("user_id").(uuid.UUID)
	app, err := h.appSvc.Submit(id, studentID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, app)
}

func (h *ApplicationHandler) Verify(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "id tidak valid"})
		return
	}
	var req struct {
		Approved bool   `json:"approved"`
		Note     string `json:"note"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	app, err := h.appSvc.Verify(id, req.Approved, req.Note)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, app)
}

func (h *ApplicationHandler) Assess(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "id tidak valid"})
		return
	}
	var req struct {
		AssessorNote     string                   `json:"assessor_note"`
		AssessorDecision models.AssessorDecision  `json:"assessor_decision" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	assessorID := c.MustGet("user_id").(uuid.UUID)
	app, err := h.appSvc.Assess(id, services.AssessInput{
		AssessorID:       assessorID,
		AssessorNote:     req.AssessorNote,
		AssessorDecision: req.AssessorDecision,
	})
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, app)
}

func (h *ApplicationHandler) Survey(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "id tidak valid"})
		return
	}
	var req struct {
		CatatanSurvei string               `json:"catatan_survei"`
		FinalDecision models.FinalDecision `json:"final_decision" binding:"required"`
		SurveyDate    string               `json:"survey_date" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	surveyDate, err := time.Parse("2006-01-02", req.SurveyDate)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "format survey_date harus YYYY-MM-DD"})
		return
	}
	adminID := c.MustGet("user_id").(uuid.UUID)
	app, err := h.appSvc.Survey(id, services.SurveyInput{
		AdminID:       adminID,
		CatatanSurvei: req.CatatanSurvei,
		FinalDecision: req.FinalDecision,
		SurveyDate:    surveyDate,
	})
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, app)
}
