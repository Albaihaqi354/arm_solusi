package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type DocumentType string

const (
	DocSKTM          DocumentType = "sktm"
	DocKartuKeluarga DocumentType = "kartu_keluarga"
	DocRapor         DocumentType = "rapor"
	DocFotoRumah     DocumentType = "foto_rumah"
	DocLainnya       DocumentType = "lainnya"
)

type Document struct {
	ID            uuid.UUID    `gorm:"type:uuid;primaryKey" json:"id"`
	ApplicationID uuid.UUID    `gorm:"type:uuid;not null" json:"application_id"`
	Type          DocumentType `gorm:"type:varchar(30);not null" json:"type"`
	FileName      string       `gorm:"type:varchar(255);not null" json:"file_name"`
	FilePath      string       `gorm:"type:varchar(500);not null" json:"file_path"`
	FileSize      int64        `json:"file_size"`
	MimeType      string       `gorm:"type:varchar(100)" json:"mime_type"`
	UploadedAt    time.Time    `json:"uploaded_at"`
}

func (d *Document) BeforeCreate(tx *gorm.DB) error {
	if d.ID == uuid.Nil {
		d.ID = uuid.New()
	}
	return nil
}
