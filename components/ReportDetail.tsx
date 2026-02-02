
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { User, UserRole, Laporan, Bidang, LaporanStatus } from '../types';
import { analyzeReport } from '../services/geminiService';

interface ReportDetailProps {
  user: User;
  laporan: Laporan[];
  bidang: Bidang[];
  onUpdate: (laporan: Laporan) => void;
  onDelete: (id: string) => void;
}

const ReportDetail: React.FC<ReportDetailProps> = ({ user, laporan, bidang, onUpdate, onDelete }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const report = laporan.find(l => l.id === id);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [feedback, setFeedback] = useState(report?.feedbackKabid || '');

  useEffect(() => {
    if (report && user.role === UserRole.BIDANG && report.status === 'Terkirim') {
      onUpdate({ ...report, status: 'Dibaca', updatedAt: new Date().toISOString() });
    }
  }, [id, user.role]);

  if (!report) return <div className="text-center py-20 font-bold text-slate-400 tracking-widest uppercase">Laporan tidak ditemukan.</div>;

  const handleSaveResponse = (newStatus: LaporanStatus) => {
    if (!feedback.trim() && newStatus === 'Ditindaklanjuti') {
      alert("Harap berikan tanggapan/catatan tindak lanjut sebelum menyelesaikan laporan.");
      return;
    }

    onUpdate({ 
      ...report, 
      status: newStatus, 
      feedbackKabid: feedback,
      updatedAt: new Date().toISOString() 
    });
    alert(`Laporan berhasil diperbarui dengan status: ${newStatus}`);
  };

  const handleAiAnalysis = async () => {
    setIsAnalyzing(true);
    const analysis = await analyzeReport(report.uraianTemuan, report.rekomendasi);
    setAiAnalysis(analysis);
    setIsAnalyzing(false);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fadeIn pb-20">
      {/* Tombol Aksi - Disembunyikan saat Print */}
      <div className="flex items-center justify-between print:hidden">
        <button onClick={() => navigate(-1)} className="font-black text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-widest text-xs">&larr; Kembali</button>
        <div className="flex gap-4">
          <button onClick={handlePrint} className="bg-slate-900 text-white px-6 py-2.5 rounded-xl shadow-lg text-xs font-black uppercase tracking-widest hover:bg-blue-600 transition-all">CETAK PDF</button>
          {user.role === UserRole.ADMIN && (
            <button onClick={() => { if(confirm("Hapus laporan ini?")) { onDelete(report.id); navigate('/'); } }} className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-xs font-bold hover:bg-red-600 hover:text-white transition-colors">HAPUS</button>
          )}
        </div>
      </div>

      {/* Konten Laporan */}
      <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100 flex flex-col md:flex-row min-h-[600px] print:rounded-none print:shadow-none print:border-none">
        
        {/* Sidebar Info - Disembunyikan saat Print */}
        <div className="w-full md:w-80 bg-slate-900 text-white p-10 space-y-8 print:hidden">
          <div>
            <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-4">Informasi Laporan</p>
            <div className="space-y-4">
              <div>
                <span className="block text-[10px] uppercase font-bold text-slate-500">Nomor Registrasi</span>
                <span className="font-mono text-sm">{report.id}</span>
              </div>
              <div>
                <span className="block text-[10px] uppercase font-bold text-slate-500">Jenjang / Kecamatan</span>
                <span className="text-sm font-bold">{report.jenjang} / {report.kecamatan}</span>
              </div>
              <div>
                <span className="block text-[10px] uppercase font-bold text-slate-500">Status Laporan</span>
                <span className="text-sm font-black text-blue-400 uppercase">{report.status}</span>
              </div>
            </div>
          </div>
          <div className="pt-8 border-t border-slate-800">
            <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-4">Disusun Oleh</p>
            <p className="font-bold">{report.userName}</p>
            <p className="text-xs text-slate-400 mt-1">{new Date(report.createdAt).toLocaleString('id-ID')}</p>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-grow p-10 md:p-16 space-y-12 bg-white print:p-0">
          
          {/* Header Cetak PDF (Hanya Muncul saat Print) */}
          <div className="print-header hidden print:block">
            <p>PEMERINTAH KABUPATEN MAGETAN</p>
            <h1>DINAS PENDIDIKAN, KEPEMUDAAN DAN OLAHRAGA</h1>
            <p>Jl. Mastrip No. 1 Magetan, Jawa Timur | Telp: (0351) 895055</p>
            <div className="my-4 border-b-2 border-black"></div>
            <h2>LAPORAN HASIL KUNJUNGAN PENGAWAS SEKOLAH</h2>
          </div>

          <header>
            <div className="flex items-center gap-2 mb-2 print:hidden">
               <span className="bg-blue-600 text-white text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-tighter">
                {report.jenjang}
              </span>
              <span className="text-slate-400 text-xs font-bold uppercase tracking-widest">
                Kecamatan {report.kecamatan}
              </span>
            </div>
            <h2 className="text-4xl font-black text-slate-900 tracking-tighter leading-none mb-2 print:text-2xl print:mb-4">{report.namaSekolah}</h2>
            <p className="text-slate-500 font-bold uppercase tracking-widest text-xs print:text-black">
              Waktu Kunjungan: {new Date(report.tanggalKunjungan).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </header>

          <section className="space-y-4">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center print:text-black print:font-bold">
              <span className="w-4 h-0.5 bg-blue-600 mr-2 print:hidden"></span> I. TEMUAN LAPANGAN
            </h3>
            <div className="bg-slate-50 p-6 rounded-2xl text-slate-700 leading-relaxed whitespace-pre-wrap font-medium border border-slate-100 print:bg-white print:p-0 print:border-none print:text-black">
              {report.uraianTemuan}
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center print:text-black print:font-bold">
              <span className="w-4 h-0.5 bg-emerald-600 mr-2 print:hidden"></span> II. REKOMENDASI TINDAK LANJUT
            </h3>
            <div className="bg-emerald-50/50 p-6 rounded-2xl text-emerald-900 leading-relaxed whitespace-pre-wrap font-medium border border-emerald-100 print:bg-white print:p-0 print:border-none print:text-black">
              {report.rekomendasi}
            </div>
          </section>

          {/* Tanggapan Bidang (Jika Ada) */}
          {report.feedbackKabid && (
            <section className="space-y-4">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center print:text-black print:font-bold">
                <span className="w-4 h-0.5 bg-amber-600 mr-2 print:hidden"></span> III. CATATAN DINAS (KEPALA BIDANG)
              </h3>
              <div className="bg-blue-50/50 p-6 rounded-2xl text-blue-900 leading-relaxed whitespace-pre-wrap font-bold italic border border-blue-100 print:bg-white print:p-0 print:border-none print:text-black">
                "{report.feedbackKabid}"
              </div>
            </section>
          )}

          {/* Area Tanda Tangan Cetak PDF */}
          <div className="signature-box hidden print:flex">
            <div className="sig-item">
              <p>Mengetahui,</p>
              <p>Kepala Bidang {bidang.find(b => b.id === report.bidangId)?.nama}</p>
              <div className="sig-space"></div>
              <p className="font-bold underline">__________________________</p>
              <p>NIP. ..........................................</p>
            </div>
            <div className="sig-item">
              <p>Magetan, {new Date().toLocaleDateString('id-ID', {day:'numeric', month:'long', year:'numeric'})}</p>
              <p>Pengawas Sekolah,</p>
              <div className="sig-space"></div>
              <p className="font-bold underline">{report.userName}</p>
              <p>ID: {report.userId}</p>
            </div>
          </div>

          {/* Interaksi Bidang - Disembunyikan saat Print */}
          <div className="print:hidden space-y-8">
            {report.fotos.length > 0 && (
              <section className="space-y-4">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Dokumentasi Foto</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {report.fotos.map(f => (
                    <img key={f.id} src={f.url} className="w-full aspect-square object-cover rounded-xl shadow-sm border border-slate-100" alt="Bukti" />
                  ))}
                </div>
              </section>
            )}

            {user.role === UserRole.BIDANG && (
              <div className="pt-10 border-t border-slate-100 space-y-6">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center text-white text-xs">✍️</div>
                  <h4 className="font-black text-slate-800 uppercase tracking-widest text-xs">Formulir Tanggapan Bidang</h4>
                </div>
                <textarea 
                  placeholder="Berikan arahan atau verifikasi hasil kunjungan ini..."
                  className="w-full px-6 py-5 rounded-3xl border border-slate-200 focus:ring-4 focus:ring-blue-100 outline-none font-medium text-slate-700 bg-slate-50/50 min-h-[150px]"
                  value={feedback}
                  onChange={e => setFeedback(e.target.value)}
                />
                <div className="flex flex-wrap gap-4">
                  <button 
                    onClick={() => handleSaveResponse('Diterima')} 
                    className="bg-amber-100 text-amber-700 px-6 py-4 rounded-2xl font-black text-[10px] uppercase hover:bg-amber-200 transition-all active:scale-95 tracking-widest"
                  >
                    Setujui Laporan
                  </button>
                  <button 
                    onClick={() => handleSaveResponse('Ditindaklanjuti')} 
                    className="bg-blue-600 text-white px-6 py-4 rounded-2xl font-black text-[10px] uppercase hover:bg-blue-700 transition-all active:scale-95 tracking-widest shadow-xl"
                  >
                    Selesai & Sampaikan Arahan
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default ReportDetail;
