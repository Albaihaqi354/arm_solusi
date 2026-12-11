package seeds

import (
	"fmt"
	"log"
	"time"

	"github.com/arm-solusi/education-aid/internal/models"
	"github.com/arm-solusi/education-aid/internal/services"
	"github.com/google/uuid"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

func Run(db *gorm.DB) {
	log.Println("🌱 Running seed data...")

	hashPw := func(pw string) string {
		h, _ := bcrypt.GenerateFromPassword([]byte(pw), bcrypt.DefaultCost)
		return string(h)
	}

	// ─── Staff Users ──────────────────────────────────────────────────────────
	staffUsers := []models.User{
		{ID: uuid.MustParse("00000000-0000-0000-0000-000000000001"), Name: "Admin Sekolah", Email: "admin@sekolah.id", PasswordHash: hashPw("password123"), Role: models.RoleAdmin},
		{ID: uuid.MustParse("00000000-0000-0000-0000-000000000002"), Name: "Operator Sekolah", Email: "operator@sekolah.id", PasswordHash: hashPw("password123"), Role: models.RoleOperator},
		{ID: uuid.MustParse("00000000-0000-0000-0000-000000000003"), Name: "Asesor Utama", Email: "asesor@sekolah.id", PasswordHash: hashPw("password123"), Role: models.RoleAsesor},
	}

	for _, u := range staffUsers {
		db.Where("email = ?", u.Email).FirstOrCreate(&u)
	}

	// ─── Student Data ─────────────────────────────────────────────────────────
	type studentData struct {
		name    string
		email   string
		profile models.StudentProfile
	}

	students := []studentData{
		{name: "Budi Santoso", email: "budi@student.id", profile: models.StudentProfile{NIS: "2024001", Kelas: "X-IPA-1", Alamat: "Jl. Mawar No. 1, RT 02/03", NamaAyah: "Santoso", PekerjaanAyah: "Buruh harian", PenghasilanAyah: 800000, NamaIbu: "Sumiati", PekerjaanIbu: "Ibu rumah tangga", PenghasilanIbu: 0, JumlahTanggungan: 5, KondisiRumah: models.RumahMenumpang, KondisiBangunan: models.BangunanTidakPermanen, SumberAir: models.AirSumur, KepemilikanMotor: false, KepemilikanMobil: false, MemilikiSKTM: true}},
		{name: "Dewi Rahayu", email: "dewi@student.id", profile: models.StudentProfile{NIS: "2024002", Kelas: "X-IPA-2", Alamat: "Jl. Melati No. 5", NamaAyah: "Rahmat", PekerjaanAyah: "Petani", PenghasilanAyah: 600000, NamaIbu: "Sari", PekerjaanIbu: "Pedagang kecil", PenghasilanIbu: 300000, JumlahTanggungan: 6, KondisiRumah: models.RumahMilikSendiri, KondisiBangunan: models.BangunanTidakPermanen, SumberAir: models.AirSumur, KepemilikanMotor: false, KepemilikanMobil: false, MemilikiSKTM: true}},
		{name: "Ahmad Fauzi", email: "ahmad@student.id", profile: models.StudentProfile{NIS: "2024003", Kelas: "XI-IPS-1", Alamat: "Dusun Cempaka RT 01/01", NamaAyah: "Fauzan", PekerjaanAyah: "Nelayan", PenghasilanAyah: 700000, NamaIbu: "Hasanah", PekerjaanIbu: "Ibu rumah tangga", PenghasilanIbu: 0, JumlahTanggungan: 4, KondisiRumah: models.RumahMilikSendiri, KondisiBangunan: models.BangunanSemiPermanen, SumberAir: models.AirLainnya, KepemilikanMotor: true, KepemilikanMobil: false, MemilikiSKTM: true}},
		{name: "Siti Aminah", email: "siti@student.id", profile: models.StudentProfile{NIS: "2024004", Kelas: "XI-IPA-1", Alamat: "Jl. Kenanga No. 10", NamaAyah: "Aminuddin", PekerjaanAyah: "Ojek online", PenghasilanAyah: 1200000, NamaIbu: "Rohana", PekerjaanIbu: "Pembantu", PenghasilanIbu: 500000, JumlahTanggungan: 3, KondisiRumah: models.RumahKontrak, KondisiBangunan: models.BangunanSemiPermanen, SumberAir: models.AirPDAM, KepemilikanMotor: true, KepemilikanMobil: false, MemilikiSKTM: false}},
		{name: "Rudi Hermawan", email: "rudi@student.id", profile: models.StudentProfile{NIS: "2024005", Kelas: "XII-IPA-2", Alamat: "Jl. Anggrek No. 3", NamaAyah: "Herwanto", PekerjaanAyah: "Karyawan pabrik", PenghasilanAyah: 2000000, NamaIbu: "Wulan", PekerjaanIbu: "Ibu rumah tangga", PenghasilanIbu: 0, JumlahTanggungan: 4, KondisiRumah: models.RumahMilikSendiri, KondisiBangunan: models.BangunanPermanen, SumberAir: models.AirPDAM, KepemilikanMotor: true, KepemilikanMobil: false, MemilikiSKTM: false}},
		{name: "Fitri Handayani", email: "fitri@student.id", profile: models.StudentProfile{NIS: "2024006", Kelas: "X-IPS-2", Alamat: "Kampung Sawah RT 03/02", NamaAyah: "Handoko", PekerjaanAyah: "Tukang kayu", PenghasilanAyah: 900000, NamaIbu: "Yanti", PekerjaanIbu: "Penjual gorengan", PenghasilanIbu: 400000, JumlahTanggungan: 5, KondisiRumah: models.RumahMilikSendiri, KondisiBangunan: models.BangunanSemiPermanen, SumberAir: models.AirSumur, KepemilikanMotor: false, KepemilikanMobil: false, MemilikiSKTM: true}},
		{name: "Eko Prasetyo", email: "eko@student.id", profile: models.StudentProfile{NIS: "2024007", Kelas: "XI-IPS-2", Alamat: "Jl. Dahlia No. 7", NamaAyah: "Prasetiyo", PekerjaanAyah: "Supir angkot", PenghasilanAyah: 1500000, NamaIbu: "Murni", PekerjaanIbu: "Warung", PenghasilanIbu: 600000, JumlahTanggungan: 3, KondisiRumah: models.RumahKontrak, KondisiBangunan: models.BangunanPermanen, SumberAir: models.AirPDAM, KepemilikanMotor: true, KepemilikanMobil: false, MemilikiSKTM: false}},
		{name: "Lina Susanti", email: "lina@student.id", profile: models.StudentProfile{NIS: "2024008", Kelas: "XII-IPS-1", Alamat: "Desa Sukamaju", NamaAyah: "Susanto", PekerjaanAyah: "Tidak bekerja", PenghasilanAyah: 0, NamaIbu: "Parti", PekerjaanIbu: "Buruh tani", PenghasilanIbu: 400000, JumlahTanggungan: 7, KondisiRumah: models.RumahMenumpang, KondisiBangunan: models.BangunanTidakPermanen, SumberAir: models.AirSumur, KepemilikanMotor: false, KepemilikanMobil: false, MemilikiSKTM: true}},
		{name: "Hendra Wijaya", email: "hendra@student.id", profile: models.StudentProfile{NIS: "2024009", Kelas: "X-IPA-3", Alamat: "Jl. Merpati No. 12", NamaAyah: "Wijaya", PekerjaanAyah: "Wiraswasta kecil", PenghasilanAyah: 2500000, NamaIbu: "Diana", PekerjaanIbu: "Guru honorer", PenghasilanIbu: 1000000, JumlahTanggungan: 2, KondisiRumah: models.RumahMilikSendiri, KondisiBangunan: models.BangunanPermanen, SumberAir: models.AirPDAM, KepemilikanMotor: true, KepemilikanMobil: false, MemilikiSKTM: false}},
		{name: "Nita Anggraini", email: "nita@student.id", profile: models.StudentProfile{NIS: "2024010", Kelas: "XI-IPA-2", Alamat: "Gg. Masjid No. 4", NamaAyah: "Anggrawan", PekerjaanAyah: "Kuli bangunan", PenghasilanAyah: 1100000, NamaIbu: "Yuli", PekerjaanIbu: "Ibu rumah tangga", PenghasilanIbu: 0, JumlahTanggungan: 5, KondisiRumah: models.RumahKontrak, KondisiBangunan: models.BangunanSemiPermanen, SumberAir: models.AirPDAM, KepemilikanMotor: false, KepemilikanMobil: false, MemilikiSKTM: true}},
		{name: "Doni Setiawan", email: "doni@student.id", profile: models.StudentProfile{NIS: "2024011", Kelas: "XII-IPA-1", Alamat: "Jl. Nangka No. 8", NamaAyah: "Setiadi", PekerjaanAyah: "Petani", PenghasilanAyah: 500000, NamaIbu: "Ningsih", PekerjaanIbu: "Penjual jamu", PenghasilanIbu: 300000, JumlahTanggungan: 6, KondisiRumah: models.RumahMilikSendiri, KondisiBangunan: models.BangunanTidakPermanen, SumberAir: models.AirSumur, KepemilikanMotor: false, KepemilikanMobil: false, MemilikiSKTM: true}},
		{name: "Rina Puspita", email: "rina@student.id", profile: models.StudentProfile{NIS: "2024012", Kelas: "X-IPS-1", Alamat: "Komplek Sejahtera B-5", NamaAyah: "Puspito", PekerjaanAyah: "Karyawan swasta", PenghasilanAyah: 3500000, NamaIbu: "Ani", PekerjaanIbu: "Ibu rumah tangga", PenghasilanIbu: 0, JumlahTanggungan: 2, KondisiRumah: models.RumahMilikSendiri, KondisiBangunan: models.BangunanPermanen, SumberAir: models.AirPDAM, KepemilikanMotor: true, KepemilikanMobil: false, MemilikiSKTM: false}},
		{name: "Yusuf Hidayat", email: "yusuf@student.id", profile: models.StudentProfile{NIS: "2024013", Kelas: "XI-IPS-3", Alamat: "Dusun Rawa RT 02/04", NamaAyah: "Hidayat", PekerjaanAyah: "Peternak ayam", PenghasilanAyah: 800000, NamaIbu: "Rahmah", PekerjaanIbu: "Ibu rumah tangga", PenghasilanIbu: 0, JumlahTanggungan: 5, KondisiRumah: models.RumahMilikSendiri, KondisiBangunan: models.BangunanSemiPermanen, SumberAir: models.AirSumur, KepemilikanMotor: true, KepemilikanMobil: false, MemilikiSKTM: true}},
		{name: "Maya Kartika", email: "maya@student.id", profile: models.StudentProfile{NIS: "2024014", Kelas: "XII-IPS-2", Alamat: "Jl. Teratai No. 6", NamaAyah: "Kartiko", PekerjaanAyah: "Tidak bekerja", PenghasilanAyah: 0, NamaIbu: "Sunarti", PekerjaanIbu: "Pembantu rumah tangga", PenghasilanIbu: 600000, JumlahTanggungan: 4, KondisiRumah: models.RumahMenumpang, KondisiBangunan: models.BangunanTidakPermanen, SumberAir: models.AirLainnya, KepemilikanMotor: false, KepemilikanMobil: false, MemilikiSKTM: true}},
		{name: "Fajar Nugroho", email: "fajar@student.id", profile: models.StudentProfile{NIS: "2024015", Kelas: "X-IPA-2", Alamat: "Jl. Cempaka No. 9", NamaAyah: "Nugroho", PekerjaanAyah: "Supir truk", PenghasilanAyah: 2200000, NamaIbu: "Lastri", PekerjaanIbu: "Warung makan", PenghasilanIbu: 800000, JumlahTanggungan: 3, KondisiRumah: models.RumahMilikSendiri, KondisiBangunan: models.BangunanPermanen, SumberAir: models.AirPDAM, KepemilikanMotor: true, KepemilikanMobil: false, MemilikiSKTM: false}},
		{name: "Indah Permata", email: "indah@student.id", profile: models.StudentProfile{NIS: "2024016", Kelas: "XI-IPA-3", Alamat: "Gang Flamboyan No. 2", NamaAyah: "Permata", PekerjaanAyah: "Buruh cuci", PenghasilanAyah: 500000, NamaIbu: "Tutik", PekerjaanIbu: "Buruh cuci", PenghasilanIbu: 400000, JumlahTanggungan: 5, KondisiRumah: models.RumahKontrak, KondisiBangunan: models.BangunanSemiPermanen, SumberAir: models.AirPDAM, KepemilikanMotor: false, KepemilikanMobil: false, MemilikiSKTM: true}},
		{name: "Bagas Pratama", email: "bagas@student.id", profile: models.StudentProfile{NIS: "2024017", Kelas: "XII-IPA-3", Alamat: "Jl. Wortel No. 11", NamaAyah: "Pratomo", PekerjaanAyah: "Penjaga toko", PenghasilanAyah: 1800000, NamaIbu: "Dwi", PekerjaanIbu: "Ibu rumah tangga", PenghasilanIbu: 0, JumlahTanggungan: 3, KondisiRumah: models.RumahKontrak, KondisiBangunan: models.BangunanPermanen, SumberAir: models.AirPDAM, KepemilikanMotor: true, KepemilikanMobil: false, MemilikiSKTM: false}},
		{name: "Tiara Dewi", email: "tiara@student.id", profile: models.StudentProfile{NIS: "2024018", Kelas: "X-IPS-3", Alamat: "Desa Ciawi Kulon", NamaAyah: "Dewa", PekerjaanAyah: "Tidak bekerja", PenghasilanAyah: 0, NamaIbu: "Kokom", PekerjaanIbu: "Pemulung", PenghasilanIbu: 300000, JumlahTanggungan: 7, KondisiRumah: models.RumahMenumpang, KondisiBangunan: models.BangunanTidakPermanen, SumberAir: models.AirLainnya, KepemilikanMotor: false, KepemilikanMobil: false, MemilikiSKTM: true}},
		{name: "Reza Firmansyah", email: "reza@student.id", profile: models.StudentProfile{NIS: "2024019", Kelas: "XI-IPA-2", Alamat: "Jl. Padi No. 14", NamaAyah: "Firmanto", PekerjaanAyah: "Karyawan pabrik", PenghasilanAyah: 2800000, NamaIbu: "Sri", PekerjaanIbu: "Kasir minimarket", PenghasilanIbu: 1500000, JumlahTanggungan: 2, KondisiRumah: models.RumahMilikSendiri, KondisiBangunan: models.BangunanPermanen, SumberAir: models.AirPDAM, KepemilikanMotor: true, KepemilikanMobil: false, MemilikiSKTM: false}},
		{name: "Sari Wulandari", email: "sari@student.id", profile: models.StudentProfile{NIS: "2024020", Kelas: "XII-IPS-3", Alamat: "Kampung Betawi RT 01/05", NamaAyah: "Wulan", PekerjaanAyah: "Ojek konvensional", PenghasilanAyah: 900000, NamaIbu: "Maryam", PekerjaanIbu: "Ibu rumah tangga", PenghasilanIbu: 0, JumlahTanggungan: 5, KondisiRumah: models.RumahMilikSendiri, KondisiBangunan: models.BangunanSemiPermanen, SumberAir: models.AirSumur, KepemilikanMotor: true, KepemilikanMobil: false, MemilikiSKTM: true}},
		{name: "Gunawan Saputra", email: "gunawan@student.id", profile: models.StudentProfile{NIS: "2024021", Kelas: "X-IPA-1", Alamat: "Jl. Rambutan No. 3", NamaAyah: "Saputro", PekerjaanAyah: "Pedagang pasar", PenghasilanAyah: 1200000, NamaIbu: "Siti", PekerjaanIbu: "Pembantu", PenghasilanIbu: 500000, JumlahTanggungan: 4, KondisiRumah: models.RumahKontrak, KondisiBangunan: models.BangunanSemiPermanen, SumberAir: models.AirPDAM, KepemilikanMotor: false, KepemilikanMobil: false, MemilikiSKTM: false}},
		{name: "Putri Maharani", email: "putri@student.id", profile: models.StudentProfile{NIS: "2024022", Kelas: "XI-IPS-1", Alamat: "Desa Cipedes", NamaAyah: "Mahara", PekerjaanAyah: "Tidak bekerja", PenghasilanAyah: 0, NamaIbu: "Ani Susanti", PekerjaanIbu: "Buruh tani", PenghasilanIbu: 350000, JumlahTanggungan: 6, KondisiRumah: models.RumahMenumpang, KondisiBangunan: models.BangunanTidakPermanen, SumberAir: models.AirSumur, KepemilikanMotor: false, KepemilikanMobil: false, MemilikiSKTM: true}},
		{name: "Dimas Aditya", email: "dimas@student.id", profile: models.StudentProfile{NIS: "2024023", Kelas: "XII-IPA-2", Alamat: "Jl. Mangga No. 20", NamaAyah: "Aditya", PekerjaanAyah: "Teknisi AC", PenghasilanAyah: 3000000, NamaIbu: "Hesti", PekerjaanIbu: "Ibu rumah tangga", PenghasilanIbu: 0, JumlahTanggungan: 2, KondisiRumah: models.RumahMilikSendiri, KondisiBangunan: models.BangunanPermanen, SumberAir: models.AirPDAM, KepemilikanMotor: true, KepemilikanMobil: false, MemilikiSKTM: false}},
		{name: "Ani Lestari", email: "ani@student.id", profile: models.StudentProfile{NIS: "2024024", Kelas: "X-IPS-2", Alamat: "Gg. Sejuk No. 1", NamaAyah: "Lestaro", PekerjaanAyah: "Kuli panggul", PenghasilanAyah: 600000, NamaIbu: "Rumini", PekerjaanIbu: "Penjual kerupuk", PenghasilanIbu: 250000, JumlahTanggungan: 5, KondisiRumah: models.RumahMenumpang, KondisiBangunan: models.BangunanTidakPermanen, SumberAir: models.AirSumur, KepemilikanMotor: false, KepemilikanMobil: false, MemilikiSKTM: true}},
		{name: "Wahyu Santoso", email: "wahyu@student.id", profile: models.StudentProfile{NIS: "2024025", Kelas: "XI-IPA-1", Alamat: "Desa Sukahati", NamaAyah: "Santoso W", PekerjaanAyah: "Peternak ikan", PenghasilanAyah: 1000000, NamaIbu: "Mulyati", PekerjaanIbu: "Ibu rumah tangga", PenghasilanIbu: 0, JumlahTanggungan: 4, KondisiRumah: models.RumahMilikSendiri, KondisiBangunan: models.BangunanSemiPermanen, SumberAir: models.AirSumur, KepemilikanMotor: true, KepemilikanMobil: false, MemilikiSKTM: false}},
	}

	appSvc := services.NewApplicationService(db)
	period := "2024/2025"
	asesorID := uuid.MustParse("00000000-0000-0000-0000-000000000003")
	adminID := uuid.MustParse("00000000-0000-0000-0000-000000000001")

	// Status distribution: 4 draft, 4 submitted, 5 under_review, 4 recommended, 3 approved, 3 rejected, 2 surveyed
	type statusTarget struct {
		status   string
		decision models.AssessorDecision
		final    models.FinalDecision
	}
	targets := []statusTarget{
		{status: "draft"},
		{status: "draft"},
		{status: "draft"},
		{status: "draft"},
		{status: "submitted"},
		{status: "submitted"},
		{status: "submitted"},
		{status: "submitted"},
		{status: "under_review"},
		{status: "under_review"},
		{status: "under_review"},
		{status: "under_review"},
		{status: "under_review"},
		{status: "recommended"},
		{status: "recommended"},
		{status: "recommended"},
		{status: "recommended"},
		{status: "approved", decision: models.DecisionRecommendSurvey, final: models.FinalApproved},
		{status: "approved", decision: models.DecisionRecommendSurvey, final: models.FinalApproved},
		{status: "approved", decision: models.DecisionRecommendSurvey, final: models.FinalApproved},
		{status: "rejected", decision: models.DecisionReject},
		{status: "rejected", decision: models.DecisionReject},
		{status: "rejected", decision: models.DecisionReject},
		{status: "rejected", decision: models.DecisionRecommendSurvey, final: models.FinalRejected},
		{status: "rejected", decision: models.DecisionRecommendSurvey, final: models.FinalRejected},
	}

	for i, sd := range students {
		// Skip jika sudah ada
		var existUser models.User
		if db.Where("email = ?", sd.email).First(&existUser).Error == nil {
			continue
		}

		// Buat user siswa
		hash, _ := bcrypt.GenerateFromPassword([]byte("password123"), bcrypt.DefaultCost)
		user := models.User{
			ID:           uuid.New(),
			Name:         sd.name,
			Email:        sd.email,
			PasswordHash: string(hash),
			Role:         models.RoleSiswa,
		}
		if err := db.Create(&user).Error; err != nil {
			log.Printf("Error creating user %s: %v", sd.name, err)
			continue
		}

		// Buat aplikasi
		app, err := appSvc.Create(user.ID, services.CreateApplicationInput{
			Period:  period,
			Profile: sd.profile,
		})
		if err != nil {
			log.Printf("Error creating application for %s: %v", sd.name, err)
			continue
		}

		target := targets[i]

		// Submit
		if target.status != "draft" {
			if _, err := appSvc.Submit(app.ID, user.ID); err != nil {
				log.Printf("Error submitting for %s: %v", sd.name, err)
				continue
			}
		}

		// Verify (operator)
		if target.status == "under_review" || target.status == "recommended" || target.status == "approved" || target.status == "rejected" {
			if _, err := appSvc.Verify(app.ID, true, "Dokumen lengkap"); err != nil {
				log.Printf("Error verifying for %s: %v", sd.name, err)
				continue
			}
		}

		// Assess (asesor)
		if target.status == "recommended" || target.status == "approved" || (target.status == "rejected" && target.decision != "") {
			decision := target.decision
			if decision == "" {
				decision = models.DecisionRecommendSurvey
			}
			if _, err := appSvc.Assess(app.ID, services.AssessInput{
				AssessorID:       asesorID,
				AssessorNote:     fmt.Sprintf("Telah ditinjau. Kondisi keluarga sesuai dengan data yang dilaporkan."),
				AssessorDecision: decision,
			}); err != nil {
				log.Printf("Error assessing for %s: %v", sd.name, err)
				continue
			}
		}

		// Survey (admin) - hanya untuk approved dan sebagian rejected
		if target.status == "approved" || (target.status == "rejected" && target.final != "") {
			surveyDate := time.Now().AddDate(0, 0, -7)
			if _, err := appSvc.Survey(app.ID, services.SurveyInput{
				AdminID:       adminID,
				CatatanSurvei: "Survei lapangan telah dilakukan. Kondisi sesuai dengan pengajuan.",
				FinalDecision: target.final,
				SurveyDate:    surveyDate,
			}); err != nil {
				log.Printf("Error surveying for %s: %v", sd.name, err)
				continue
			}
		}

		log.Printf("✅ Seeded: %s (%s) → %s", sd.name, sd.email, target.status)
	}

	log.Println("✅ Seed selesai!")
}
