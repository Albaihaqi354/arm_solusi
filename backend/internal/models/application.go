package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type ApplicationStatus string

const (
	StatusDraft       ApplicationStatus = "draft"
	StatusSubmitted   ApplicationStatus = "submitted"
	StatusUnderReview ApplicationStatus = "under_review"
	StatusRecommended ApplicationStatus = "recommended"
	StatusSurveyed    ApplicationStatus = "surveyed"
	StatusApproved    ApplicationStatus = "approved"
	StatusRejected    ApplicationStatus = "rejected"
)

type Application struct {
	ID          uuid.UUID         `gorm:"type:uuid;primaryKey" json:"id"`
	StudentID   uuid.UUID         `gorm:"type:uuid;not null" json:"student_id"`
	Student     User              `gorm:"foreignKey:StudentID" json:"student,omitempty"`
	Status      ApplicationStatus `gorm:"type:varchar(30);default:'draft'" json:"status"`
	Period      string            `gorm:"type:varchar(20);not null" json:"period"`
	SubmittedAt *time.Time        `json:"submitted_at,omitempty"`
	CreatedAt   time.Time         `json:"created_at"`
	UpdatedAt   time.Time         `json:"updated_at"`

	// Relations
	Profile       *StudentProfile `gorm:"foreignKey:ApplicationID" json:"profile,omitempty"`
	Documents     []Document      `gorm:"foreignKey:ApplicationID" json:"documents,omitempty"`
	Assessment    *Assessment     `gorm:"foreignKey:ApplicationID" json:"assessment,omitempty"`
	SurveyResult  *SurveyResult   `gorm:"foreignKey:ApplicationID" json:"survey_result,omitempty"`
}

func (a *Application) BeforeCreate(tx *gorm.DB) error {
	if a.ID == uuid.Nil {
		a.ID = uuid.New()
	}
	return nil
}

type KondisiRumah string
type KondisiBangunan string
type SumberAir string

const (
	RumahMilikSendiri KondisiRumah = "milik_sendiri"
	RumahKontrak      KondisiRumah = "kontrak"
	RumahMenumpang    KondisiRumah = "menumpang"

	BangunanPermanen     KondisiBangunan = "permanen"
	BangunanSemiPermanen KondisiBangunan = "semi_permanen"
	BangunanTidakPermanen KondisiBangunan = "tidak_permanen"

	AirPDAM   SumberAir = "pdam"
	AirSumur  SumberAir = "sumur"
	AirLainnya SumberAir = "lainnya"
)

type StudentProfile struct {
	ID            uuid.UUID       `gorm:"type:uuid;primaryKey" json:"id"`
	ApplicationID uuid.UUID       `gorm:"type:uuid;not null;uniqueIndex" json:"application_id"`

	// Data Siswa
	NIS    string `gorm:"type:varchar(20)" json:"nis"`
	Kelas  string `gorm:"type:varchar(10)" json:"kelas"`
	Alamat string `gorm:"type:text" json:"alamat"`

	// Data Orang Tua/Wali
	NamaAyah       string `gorm:"type:varchar(255)" json:"nama_ayah"`
	PekerjaanAyah  string `gorm:"type:varchar(255)" json:"pekerjaan_ayah"`
	PenghasilanAyah int    `json:"penghasilan_ayah"`

	NamaIbu       string `gorm:"type:varchar(255)" json:"nama_ibu"`
	PekerjaanIbu  string `gorm:"type:varchar(255)" json:"pekerjaan_ibu"`
	PenghasilanIbu int    `json:"penghasilan_ibu"`

	// Data Ekonomi
	JumlahTanggungan   int             `json:"jumlah_tanggungan"`
	KondisiRumah       KondisiRumah    `gorm:"type:varchar(30)" json:"kondisi_rumah"`
	KondisiBangunan    KondisiBangunan `gorm:"type:varchar(30)" json:"kondisi_bangunan"`
	SumberAir          SumberAir       `gorm:"type:varchar(20)" json:"sumber_air"`
	KepemilikanMotor   bool            `json:"kepemilikan_motor"`
	KepemilikanMobil   bool            `json:"kepemilikan_mobil"`
	MemilikiSKTM       bool            `json:"memiliki_sktm"`
	KeteranganTambahan string          `gorm:"type:text" json:"keterangan_tambahan"`

	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

func (sp *StudentProfile) BeforeCreate(tx *gorm.DB) error {
	if sp.ID == uuid.Nil {
		sp.ID = uuid.New()
	}
	return nil
}
