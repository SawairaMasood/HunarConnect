import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Bookmark, Calendar, CheckCircle2, GraduationCap, MapPin } from 'lucide-react';
import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { SafeImage } from '../components/common/SafeImage';
import { useAuth } from '../contexts/AuthContext';
import { apiRequest } from '../services/apiClient';

export const TrainingDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['training-program', id],
    queryFn: () => apiRequest<{ program: any }>(`/api/training/${id}`),
  });

  const { data: enrollmentsData } = useQuery({
    queryKey: ['my-enrollments', user?.id],
    enabled: Boolean(user),
    queryFn: () => apiRequest<{ enrollments: any[] }>('/api/training/enrollments/mine'),
  });

  const enrollMutation = useMutation({
    mutationFn: () => apiRequest(`/api/training/${id}/enroll`, { method: 'POST' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-enrollments'] });
    },
  });

  const toggleSave = async () => {
    if (!user) return navigate('/login');
    await apiRequest('/api/customer/saved', {
      method: 'POST',
      body: JSON.stringify({ itemType: 'TRAINING', itemId: id }),
    });
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="h-64 rounded-3xl bg-white border border-[#24152F]/10 animate-pulse" />
      </div>
    );
  }

  const program = data?.program;
  if (!program) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-3">
        <h1 className="font-display font-bold text-2xl text-[#24152F]">Training Program Not Found</h1>
        <Link to="/training" className="text-sm font-bold text-[#FF705E] underline">
          Return to Learning Hub
        </Link>
      </div>
    );
  }

  const enrolled = (enrollmentsData?.enrollments || []).find((e) => e.trainingId === program.id);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <Link to="/training" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#352044] hover:text-[#FF705E]">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Learning Hub
      </Link>

      <div className="rounded-3xl border border-[#24152F]/10 bg-white overflow-hidden shadow-sm">
        <div className="h-56">
          <SafeImage src={program.imageUrl} alt={program.title} fallbackLabel={program.providerName} />
        </div>
        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#24152F]/10 pb-5">
            <div className="space-y-2">
              <div className="text-xs font-mono-num text-[#FF705E] font-semibold">
                {program.format} · {program.feeType} · {program.category?.nameEn}
              </div>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#24152F]">
                {program.title}
              </h1>
              <div className="text-sm font-semibold text-[#352044]">{program.providerName}</div>
              <div className="flex flex-wrap gap-4 text-xs text-[#5A5363]">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#FF705E]" /> {program.district}, {program.province}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> Starts {new Date(program.startDate).toLocaleDateString()}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={toggleSave}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#24152F]/15 px-4 py-2 text-xs font-bold text-[#24152F] hover:bg-[#FAF8F5] shrink-0"
            >
              <Bookmark className="w-4 h-4" /> Save
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-4">
              <div>
                <h2 className="font-display font-bold text-base text-[#24152F]">Program Overview</h2>
                <p className="text-sm text-[#5A5363] mt-1.5 leading-relaxed">{program.description}</p>
              </div>
              <div>
                <h2 className="font-display font-bold text-base text-[#24152F]">Eligibility</h2>
                <p className="text-sm text-[#5A5363] mt-1.5">{program.eligibility}</p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#FAF8F5] border border-[#24152F]/10 p-5 space-y-4 h-fit">
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#5A5363]">Duration</span>
                  <span className="font-semibold text-[#24152F]">{program.duration}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5A5363]">Schedule</span>
                  <span className="font-semibold text-[#24152F]">{program.schedule}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5A5363]">Certificate</span>
                  <span className="font-semibold text-[#24152F]">{program.certificate ? 'Included' : 'No'}</span>
                </div>
              </div>

              {enrolled ? (
                <div className="rounded-xl bg-[#A9DCC9]/30 border border-[#24152F]/15 p-3 text-xs font-bold text-[#24152F] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Registered ({enrolled.progress}% progress)
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (!user) return navigate('/login');
                    enrollMutation.mutate();
                  }}
                  disabled={enrollMutation.isPending}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#24152F] py-3 text-xs font-bold text-white hover:bg-[#352044]"
                >
                  <GraduationCap className="w-4 h-4" />
                  {enrollMutation.isPending ? 'Registering...' : 'Register for Program'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
