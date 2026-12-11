package handlers

import (
	"fmt"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/arm-solusi/education-aid/internal/config"
	"github.com/arm-solusi/education-aid/internal/models"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

type DocumentHandler struct {
	db *gorm.DB
}

func NewDocumentHandler(db *gorm.DB) *DocumentHandler {
	return &DocumentHandler{db: db}
}

func (h *DocumentHandler) Upload(c *gin.Context) {
	appID, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "id tidak valid"})
		return
	}

	// Validasi aplikasi ada
	var app models.Application
	if err := h.db.First(&app, "id = ?", appID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "pengajuan tidak ditemukan"})
		return
	}

	file, header, err := c.Request.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "file tidak ditemukan dalam request"})
		return
	}
	defer file.Close()

	docType := c.PostForm("type")
	if docType == "" {
		docType = "lainnya"
	}

	// Buat folder jika belum ada
	uploadDir := filepath.Join(config.AppConfig.UploadDir, appID.String())
	if err := os.MkdirAll(uploadDir, 0755); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "gagal membuat direktori upload"})
		return
	}

	// Simpan file dengan nama unik
	ext := filepath.Ext(header.Filename)
	newFileName := fmt.Sprintf("%s_%s%s", docType, time.Now().Format("20060102150405"), ext)
	filePath := filepath.Join(uploadDir, newFileName)

	out, err := os.Create(filePath)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "gagal menyimpan file"})
		return
	}
	defer out.Close()

	buf := make([]byte, 32*1024)
	for {
		n, readErr := file.Read(buf)
		if n > 0 {
			out.Write(buf[:n])
		}
		if readErr != nil {
			break
		}
	}

	// Deteksi mime type dari ekstensi
	mimeType := "application/octet-stream"
	switch strings.ToLower(ext) {
	case ".pdf":
		mimeType = "application/pdf"
	case ".jpg", ".jpeg":
		mimeType = "image/jpeg"
	case ".png":
		mimeType = "image/png"
	}

	doc := &models.Document{
		ID:            uuid.New(),
		ApplicationID: appID,
		Type:          models.DocumentType(docType),
		FileName:      header.Filename,
		FilePath:      filePath,
		FileSize:      header.Size,
		MimeType:      mimeType,
		UploadedAt:    time.Now(),
	}

	if err := h.db.Create(doc).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "gagal menyimpan data dokumen"})
		return
	}

	c.JSON(http.StatusCreated, doc)
}

func (h *DocumentHandler) List(c *gin.Context) {
	appID, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "id tidak valid"})
		return
	}

	var docs []models.Document
	if err := h.db.Where("application_id = ?", appID).Order("uploaded_at DESC").Find(&docs).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": docs})
}

func (h *DocumentHandler) Delete(c *gin.Context) {
	appID, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "id tidak valid"})
		return
	}
	docID, err := uuid.Parse(c.Param("docId"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "docId tidak valid"})
		return
	}

	var doc models.Document
	if err := h.db.Where("id = ? AND application_id = ?", docID, appID).First(&doc).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "dokumen tidak ditemukan"})
		return
	}

	// Hapus file fisik
	os.Remove(doc.FilePath)

	if err := h.db.Delete(&doc).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "dokumen berhasil dihapus"})
}
