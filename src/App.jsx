import React, { useState, useEffect } from 'react';
import {
  CheckCircle2, Circle, Clock, BookOpen, LayoutDashboard, ChevronRight,
  AlertCircle, Plus, Pencil, Trash2, X, Save, Layers, ExternalLink
} from 'lucide-react';

const DEFAULT_COURSES = [
  { id: '1', title: 'Akuntansi Biaya 200', code: 'TUTON FE', sessionCount: 8 },
  { id: '2', title: 'Bahasa Inggris 129', code: 'TUTON FKIP NON PENDAS', sessionCount: 8 },
  { id: '3', title: 'Hubungan Industrial 187', code: 'TUTON FE', sessionCount: 8 },
  { id: '4', title: 'Komunikasi Bisnis 219', code: 'TUTON FE', sessionCount: 8 },
  { id: '5', title: 'Pengantar Ekonomi Makro 333', code: 'TUTON FE', sessionCount: 8 },
  { id: '6', title: 'Pengantar Statistika 1004', code: 'TUTON FST', sessionCount: 8 },
  { id: '7', title: 'Perilaku Organisasi 224', code: 'TUTON FE', sessionCount: 8 },
];

const createSessions = (count) => Array.from({ length: parseInt(count) || 8 }, (_, i) => ({
  session: i + 1,
  discussionDone: false,
  discussionDeadline: '',
  taskDone: false,
  taskDeadline: '',
}));

export default function App() {
  const [courses, setCourses] = useState(() => {
    const saved = localStorage.getItem('ut_courses_list_v2');
    return saved ? JSON.parse(saved) : DEFAULT_COURSES;
  });

  const [courseData, setCourseData] = useState(() => {
    const saved = localStorage.getItem('ut_tracker_data_v2');
    if (saved) return JSON.parse(saved);
    const initialData = {};
    DEFAULT_COURSES.forEach(c => { initialData[c.id] = createSessions(c.sessionCount); });
    return initialData;
  });

  const [activeCourseId, setActiveCourseId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [formData, setFormData] = useState({ title: '', code: '', sessionCount: 8 });

  useEffect(() => {
    localStorage.setItem('ut_courses_list_v2', JSON.stringify(courses));
    localStorage.setItem('ut_tracker_data_v2', JSON.stringify(courseData));
  }, [courses, courseData]);

  useEffect(() => {
    const handlePopState = (e) => {
      if (e.state && e.state.courseId) {
        setActiveCourseId(e.state.courseId);
      } else {
        setActiveCourseId(null);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleOpenCourse = (courseId) => {
    setActiveCourseId(courseId);
    window.history.pushState({ courseId }, '', `#course-${courseId}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCloseCourse = () => {
    setActiveCourseId(null);
    if (window.history.state && window.history.state.courseId) {
      window.history.back();
    } else {
      window.history.replaceState(null, '', window.location.pathname);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleToggle = (courseId, sessionIndex, type) => {
    const newData = { ...courseData };
    newData[courseId][sessionIndex][type] = !newData[courseId][sessionIndex][type];
    setCourseData(newData);
  };

  const handleDeadlineChange = (courseId, sessionIndex, type, value) => {
    const newData = { ...courseData };
    newData[courseId][sessionIndex][type] = value;
    setCourseData(newData);
  };

  const calculateProgress = (courseId) => {
    const sessions = courseData[courseId];
    if (!sessions) return 0;
    const totalItems = sessions.length * 2;
    const doneItems = sessions.reduce((acc, curr) => {
      return acc + (curr.discussionDone ? 1 : 0) + (curr.taskDone ? 1 : 0);
    }, 0);
    return Math.round((doneItems / totalItems) * 100);
  };

  const getStatusColor = (deadline) => {
    if (!deadline) return 'text-gray-400';
    const today = new Date();
    const target = new Date(deadline);
    const diffDays = Math.ceil((target - today) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return 'text-red-600 font-bold';
    if (diffDays <= 2) return 'text-orange-500 font-bold';
    return 'text-blue-600';
  };

  const openAddModal = () => {
    setEditingCourse(null);
    setFormData({ title: '', code: '', sessionCount: 8 });
    setIsModalOpen(true);
  };

  const openEditModal = (e, course) => {
    e.stopPropagation();
    setEditingCourse(course);
    setFormData({ title: course.title, code: course.code, sessionCount: course.sessionCount || 8 });
    setIsModalOpen(true);
  };

  const handleDeleteCourse = (e, id) => {
    e.stopPropagation();
    if (window.confirm('Hapus mata kuliah ini? Data progres juga akan hilang.')) {
      setCourses(courses.filter(c => c.id !== id));
      const newData = { ...courseData };
      delete newData[id];
      setCourseData(newData);
    }
  };

  const handleSaveCourse = (e) => {
    e.preventDefault();
    const count = parseInt(formData.sessionCount);

    if (editingCourse) {
      setCourses(courses.map(c => c.id === editingCourse.id ? { ...c, ...formData, sessionCount: count } : c));
      const currentSessions = [...courseData[editingCourse.id]];
      let updatedSessions;

      if (count > currentSessions.length) {
        const extra = Array.from({ length: count - currentSessions.length }, (_, i) => ({
          session: currentSessions.length + i + 1,
          discussionDone: false,
          discussionDeadline: '',
          taskDone: false,
          taskDeadline: '',
        }));
        updatedSessions = [...currentSessions, ...extra];
      } else {
        updatedSessions = currentSessions.slice(0, count);
      }

      setCourseData({ ...courseData, [editingCourse.id]: updatedSessions });
    } else {
      const newId = Date.now().toString();
      setCourses([...courses, { id: newId, ...formData, sessionCount: count }]);
      setCourseData({ ...courseData, [newId]: createSessions(count) });
    }
    setIsModalOpen(false);
  };

  const activeCourse = courses.find(c => c.id === activeCourseId);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-blue-800 flex items-center gap-3">
              <img src="/LOGO-UT-BULAT.png" alt="UT Logo" className="w-9 h-9 object-contain drop-shadow-sm" />
              Tracking UT
            </h1>
            <p className="text-slate-500">Sesuaikan jumlah sesi dan pantau progres tugas Anda.</p>
          </div>
          <div className="flex flex-wrap gap-2 md:justify-end">
            {!activeCourseId ? (
              <>
                <a href="https://myut.ut.ac.id/auth/login" target="_blank" rel="noopener noreferrer" className="bg-white border border-slate-200 text-slate-700 px-3 py-2 rounded-lg hover:bg-slate-100 transition flex items-center gap-1.5 shadow-sm text-sm font-bold">
                  <ExternalLink className="w-4 h-4 text-blue-500" /> MyUT
                </a>
                <a href="https://univterbuka.kotobee.com/#/library" target="_blank" rel="noopener noreferrer" className="bg-white border border-slate-200 text-slate-700 px-3 py-2 rounded-lg hover:bg-slate-100 transition flex items-center gap-1.5 shadow-sm text-sm font-bold">
                  <BookOpen className="w-4 h-4 text-blue-500" /> Ruang Baca Virtual
                </a>
                <button onClick={openAddModal} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition flex items-center gap-2 shadow-lg shadow-green-200 text-sm font-bold ml-0 md:ml-2">
                  <Plus className="w-4 h-4" /> Tambah Matkul
                </button>
              </>
            ) : (
              <button onClick={handleCloseCourse} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center gap-2 shadow-lg shadow-blue-200 text-sm font-bold">
                <LayoutDashboard className="w-4 h-4" /> Dashboard
              </button>
            )}
          </div>
        </header>

        {isModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
            <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl animate-in zoom-in duration-200">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">{editingCourse ? 'Edit Mata Kuliah' : 'Tambah Mata Kuliah'}</h3>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition">
                  <X className="w-6 h-6 text-slate-400" />
                </button>
              </div>
              <form onSubmit={handleSaveCourse} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Nama Mata Kuliah</label>
                  <input required className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition" placeholder="Contoh: Akuntansi Biaya 200" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Kode / Keterangan</label>
                  <input required className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition" placeholder="Contoh: TUTON FE" value={formData.code} onChange={(e) => setFormData({ ...formData, code: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-2">
                    <Layers className="w-4 h-4" /> Jumlah Sesi
                  </label>
                  <input required type="number" min="1" max="16" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition" value={formData.sessionCount} onChange={(e) => setFormData({ ...formData, sessionCount: e.target.value })} />
                  <p className="text-[10px] text-slate-400 mt-1 italic">*Biasanya UT memiliki 8 sesi per semester.</p>
                </div>
                <button type="submit" className="w-full py-3.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition flex items-center justify-center gap-2 shadow-lg shadow-blue-100">
                  <Save className="w-5 h-5" /> Simpan Mata Kuliah
                </button>
              </form>
            </div>
          </div>
        )}

        {!activeCourseId ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => {
              const progress = calculateProgress(course.id);
              return (
                <div key={course.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-all group relative" onClick={() => handleOpenCourse(course.id)}>
                  <div className="h-32 bg-gradient-to-br from-blue-600 to-indigo-700 p-5 flex flex-col justify-end relative">
                    <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={(e) => openEditModal(e, course)} className="p-2 bg-white/20 hover:bg-white/40 backdrop-blur-md rounded-lg text-white transition">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={(e) => handleDeleteCourse(e, course.id)} className="p-2 bg-red-500/80 hover:bg-red-500 rounded-lg text-white transition">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="bg-white/20 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">{course.code}</span>
                      <span className="bg-blue-400/30 text-blue-50 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">{course.sessionCount || 8} SESI</span>
                    </div>
                    <h3 className="text-white font-bold text-lg leading-tight line-clamp-2">{course.title}</h3>
                  </div>
                  <div className="p-5">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Progres Tugas</span>
                      <span className="text-sm font-bold text-blue-600">{progress}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2.5 mb-5">
                      <div className="bg-green-500 h-2.5 rounded-full transition-all duration-700 ease-out" style={{ width: `${progress}%` }}></div>
                    </div>
                    <button className="w-full py-2.5 bg-slate-50 text-slate-600 rounded-xl text-sm font-bold flex items-center justify-center gap-2 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                      Buka Tracking
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
            {courses.length === 0 && (
              <div className="col-span-full py-24 text-center border-2 border-dashed border-slate-200 rounded-3xl text-slate-400 bg-white/50">
                <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-10" />
                <p className="font-medium text-lg">Belum ada mata kuliah yang didaftarkan.</p>
                <button onClick={openAddModal} className="mt-4 text-blue-600 font-bold hover:underline flex items-center gap-1 mx-auto">
                  Tambah Mata Kuliah Sekarang
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-bottom-6 duration-500">
            <div className="bg-white rounded-3xl shadow-xl shadow-slate-200 border border-slate-200 overflow-hidden">
              <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-8 text-white">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                  <div className="flex items-center gap-4">
                    <div className="bg-blue-600 p-3 rounded-2xl shadow-lg shadow-blue-900/20">
                      <BookOpen className="w-8 h-8" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold leading-tight">{activeCourse.title}</h2>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-slate-400 uppercase text-[10px] font-black tracking-widest">{activeCourse.code}</span>
                        <span className="h-1 w-1 bg-slate-500 rounded-full"></span>
                        <span className="text-blue-400 text-[10px] font-black tracking-widest">{courseData[activeCourseId]?.length} TOTAL SESI</span>
                      </div>
                    </div>
                  </div>
                  <a 
                    href="https://elearning.ut.ac.id/login/index.php" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="bg-white/10 hover:bg-white/20 text-white px-4 py-2.5 rounded-xl text-sm font-bold transition flex items-center justify-center gap-2 border border-white/10 shadow-sm"
                  >
                    Buka e-Learning <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
                <div className="flex items-center gap-4 mt-6 bg-white/5 p-4 rounded-2xl border border-white/10">
                  <div className="flex-1">
                    <div className="flex justify-between text-[10px] font-bold text-slate-400 mb-1.5 uppercase">
                      <span>Total Penyelesaian</span>
                      <span>{calculateProgress(activeCourseId)}%</span>
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                      <div className="bg-blue-500 h-full transition-all duration-700" style={{ width: `${calculateProgress(activeCourseId)}%` }}></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 md:p-8 space-y-5 bg-slate-50/50">
                {courseData[activeCourseId]?.map((item, idx) => (
                  <div key={idx} className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-blue-100 transition-all group">
                    <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                      <div className="flex items-center gap-4 min-w-[120px]">
                        <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center font-black text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                          {item.session}
                        </div>
                        <span className="font-bold text-slate-800 text-lg">Sesi {item.session}</span>
                      </div>

                      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className={`p-4 rounded-xl border transition-all ${item.discussionDone ? 'bg-green-50 border-green-100' : 'bg-white border-slate-100'}`}>
                          <div className="flex items-center justify-between mb-3">
                            <button onClick={() => handleToggle(activeCourseId, idx, 'discussionDone')} className={`flex items-center gap-2 text-sm font-bold transition ${item.discussionDone ? 'text-green-700' : 'text-slate-500 hover:text-blue-600'}`}>
                              {item.discussionDone ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
                              Diskusi
                            </button>
                            <div className="flex items-center gap-1.5">
                              <Clock className={`w-3.5 h-3.5 ${getStatusColor(item.discussionDeadline)}`} />
                              <input type="date" className="text-[11px] border-none bg-transparent focus:ring-0 cursor-pointer font-bold text-slate-500 p-0" value={item.discussionDeadline} onChange={(e) => handleDeadlineChange(activeCourseId, idx, 'discussionDeadline', e.target.value)} />
                            </div>
                          </div>
                          <div className="h-1.5 w-full bg-slate-100/50 rounded-full overflow-hidden">
                            <div className={`h-full transition-all duration-500 ${item.discussionDone ? 'bg-green-500 w-full' : 'bg-slate-200 w-0'}`}></div>
                          </div>
                        </div>

                        <div className={`p-4 rounded-xl border transition-all ${item.taskDone ? 'bg-green-50 border-green-100' : 'bg-white border-slate-100'}`}>
                          <div className="flex items-center justify-between mb-3">
                            <button onClick={() => handleToggle(activeCourseId, idx, 'taskDone')} className={`flex items-center gap-2 text-sm font-bold transition ${item.taskDone ? 'text-green-700' : 'text-slate-500 hover:text-blue-600'}`}>
                              {item.taskDone ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
                              Tugas
                            </button>
                            <div className="flex items-center gap-1.5">
                              <Clock className={`w-3.5 h-3.5 ${getStatusColor(item.taskDeadline)}`} />
                              <input type="date" className="text-[11px] border-none bg-transparent focus:ring-0 cursor-pointer font-bold text-slate-500 p-0" value={item.taskDeadline} onChange={(e) => handleDeadlineChange(activeCourseId, idx, 'taskDeadline', e.target.value)} />
                            </div>
                          </div>
                          <div className="h-1.5 w-full bg-slate-100/50 rounded-full overflow-hidden">
                            <div className={`h-full transition-all duration-500 ${item.taskDone ? 'bg-green-500 w-full' : 'bg-slate-200 w-0'}`}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-col md:flex-row items-center justify-between gap-4 px-4">
              <div className="flex items-center gap-3 text-slate-400 text-xs italic">
                <AlertCircle className="w-4 h-4" />
                Semua perubahan disimpan secara otomatis ke browser Anda.
              </div>
              <button onClick={handleCloseCourse} className="text-blue-600 font-bold text-sm hover:bg-blue-50 px-6 py-2 rounded-xl transition">
                Tutup Halaman Ini
              </button>
            </div>
          </div>
        )}
      </div>

      <footer className="mt-16 text-center text-slate-300 text-[10px] pb-10 font-bold uppercase tracking-[0.2em]">
        UT - Course & Task Progress Tracker
      </footer>
    </div>
  );
}