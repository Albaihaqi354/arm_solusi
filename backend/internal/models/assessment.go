package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type ScoreCategory string
type AssessorDecision string

const (
	CategoryHigh   ScoreCategory = "high"
	CategoryMedium ScoreCategory = "medium"
	CategoryLow    ScoreCategory = "low"

	DecisionRecommendSurvey AssessorDecision = "recommend_survey"
	DecisionReject          AssessorDecision = "reject"
)

type Assessment struct {
	ID            uuid.UUID        `gorm:"type:uuid;primaryKey" json:"id"`
	ApplicationID uuid.UUID        `gorm:"type:uuid;not null;uniqueIndex" json:"application_id"`
	AssessorID    *uuid.UUID       `gorm:"type:uuid" json:"assessor_id,omitempty"`
	Assessor      *User            `gorm:"foreignKey:AssessorID" json:"assessor,omitempty"`

	// Auto-scoring
	AutoScore    float64       `gorm:"type:decimal(5,2)" json:"auto_score"`
	AutoCategory ScoreCategory `gorm:"type:varchar(20)" json:"auto_category"`
	ScoreDetails string        `gorm:"type:jsonb" json:"score_details"` // JSON breakdown per kriteria

	// Asesor review
	AssessorNote     string           `gorm:"type:text" json:"assessor_note,omitempty"`
	AssessorDecision *AssessorDecision `gorm:"type:varchar(30)" json:"assessor_decision,omitempty"`
	AssessedAt       *time.Time       `json:"assessed_at,omitempty"`

	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

func (a *Assessment) BeforeCreate(tx *gorm.DB) error {
	if a.ID == uuid.Nil {
		a.ID = uuid.New()
	}
	return nil
}

type FinalDecision string

const (
	FinalApproved FinalDecision = "approved"
	FinalRejected FinalDecision = "rejected"
)

type SurveyResult struct {
	ID            uuid.UUID     `gorm:"type:uuid;primaryKey" json:"id"`
	ApplicationID uuid.UUID     `gorm:"type:uuid;not null;uniqueIndex" json:"application_id"`
	AdminID       uuid.UUID     `gorm:"type:uuid;not null" json:"admin_id"`
	Admin         User          `gorm:"foreignKey:AdminID" json:"admin,omitempty"`

	CatatanSurvei string        `gorm:"type:text" json:"catatan_survei"`
	FinalDecision FinalDecision `gorm:"type:varchar(20);not null" json:"final_decision"`
	SurveyDate    time.Time     `json:"survey_date"`

	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

func (sr *SurveyResult) BeforeCreate(tx *gorm.DB) error {
	if sr.ID == uuid.Nil {
		sr.ID = uuid.New()
	}
	return nil
}
