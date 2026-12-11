package services

import (
	"encoding/json"

	"github.com/arm-solusi/education-aid/internal/models"
)

type ScoreBreakdown struct {
	Penghasilan      float64 `json:"penghasilan"`
	Tanggungan       float64 `json:"tanggungan"`
	Aset             float64 `json:"aset"`
	KondisiBangunan  float64 `json:"kondisi_bangunan"`
	FasilitasAir     float64 `json:"fasilitas_air"`
	SKTM             float64 `json:"sktm"`
	TotalScore       float64 `json:"total_score"`
}

type ScoringResult struct {
	Score    float64              `json:"score"`
	Category models.ScoreCategory `json:"category"`
	Details  ScoreBreakdown       `json:"details"`
}

// CalculateScore menghitung skor kelayakan berdasarkan profil siswa.
// Skor 0–100: semakin tinggi = semakin membutuhkan bantuan.
func CalculateScore(profile *models.StudentProfile) ScoringResult {
	breakdown := ScoreBreakdown{}

	// 1. Penghasilan total (bobot 35%)
	totalPenghasilan := profile.PenghasilanAyah + profile.PenghasilanIbu
	incomeScore := calculateIncomeScore(totalPenghasilan)
	breakdown.Penghasilan = incomeScore * 0.35

	// 2. Jumlah tanggungan (bobot 20%)
	tanggunganScore := calculateTanggunganScore(profile.JumlahTanggungan)
	breakdown.Tanggungan = tanggunganScore * 0.20

	// 3. Kepemilikan aset (bobot 15%)
	asetScore := calculateAsetScore(profile.KepemilikanMotor, profile.KepemilikanMobil)
	breakdown.Aset = asetScore * 0.15

	// 4. Kondisi bangunan (bobot 15%)
	bangunanScore := calculateBangunanScore(profile.KondisiBangunan)
	breakdown.KondisiBangunan = bangunanScore * 0.15

	// 5. Sumber air (bobot 10%)
	airScore := calculateAirScore(profile.SumberAir)
	breakdown.FasilitasAir = airScore * 0.10

	// 6. SKTM (bobot 5%)
	sktmScore := 0.0
	if profile.MemilikiSKTM {
		sktmScore = 100.0
	}
	breakdown.SKTM = sktmScore * 0.05

	total := breakdown.Penghasilan + breakdown.Tanggungan + breakdown.Aset +
		breakdown.KondisiBangunan + breakdown.FasilitasAir + breakdown.SKTM
	breakdown.TotalScore = total

	category := categorizeScore(total)

	return ScoringResult{
		Score:    total,
		Category: category,
		Details:  breakdown,
	}
}

func calculateIncomeScore(total int) float64 {
	switch {
	case total < 500_000:
		return 100
	case total < 1_000_000:
		return 80
	case total < 2_500_000:
		return 60
	case total < 5_000_000:
		return 30
	default:
		return 10
	}
}

func calculateTanggunganScore(jumlah int) float64 {
	switch {
	case jumlah >= 6:
		return 100
	case jumlah == 5:
		return 85
	case jumlah == 4:
		return 70
	case jumlah == 3:
		return 50
	case jumlah == 2:
		return 30
	default:
		return 10
	}
}

func calculateAsetScore(punya_motor, punya_mobil bool) float64 {
	if punya_mobil {
		return 10
	}
	if punya_motor {
		return 50
	}
	return 100
}

func calculateBangunanScore(kondisi models.KondisiBangunan) float64 {
	switch kondisi {
	case models.BangunanTidakPermanen:
		return 100
	case models.BangunanSemiPermanen:
		return 60
	default: // permanen
		return 20
	}
}

func calculateAirScore(sumber models.SumberAir) float64 {
	switch sumber {
	case models.AirLainnya:
		return 100
	case models.AirSumur:
		return 70
	default: // pdam
		return 30
	}
}

func categorizeScore(score float64) models.ScoreCategory {
	switch {
	case score >= 70:
		return models.CategoryHigh
	case score >= 40:
		return models.CategoryMedium
	default:
		return models.CategoryLow
	}
}

func ScoreDetailsToJSON(breakdown ScoreBreakdown) string {
	b, _ := json.Marshal(breakdown)
	return string(b)
}
