import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { ScoreRing } from '../../components/ui/ScoreRing';
import { RadarChart } from '../../components/charts/RadarChart';
import interviewService from '../../services/interviewService';
import { useToast } from '../../hooks/useToast';
import { CheckCircle2, ChevronRight, AlertTriangle, AlertCircle } from 'lucide-react';

export const CompareView: React.FC = () => {
  const { showToast } = useToast();
  const [interviews, setInterviews] = useState<any[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCompletedInterviews();
  }, []);

  const fetchCompletedInterviews = async () => {
    try {
      setLoading(true);
      const res = await interviewService.list();
      // Filter interviews that have finished grading
      const completed = res.data.filter((i: any) => i.status === 'completed' && i.overallEvaluation);
      setInterviews(completed);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const toggleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds((prev) => prev.filter((item) => item !== id));
    } else {
      if (selectedIds.length >= 4) {
        showToast('You can compare at most 4 candidates at once.', 'warning');
        return;
      }
      setSelectedIds((prev) => [...prev, id]);
    }
  };

  const getCompareData = () => {
    return interviews.filter((i) => selectedIds.includes(i._id));
  };

  const comparedList = getCompareData();

  return (
    <>
      <PageHeader
        title="Talent Comparison Grid"
        description="Select up to 4 completed sessions to compare AI dimension scorecards side-by-side."
      />

      {/* Candidates Selection Panel */}
      <div className="mb-8">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Completed Sessions</h3>
        {loading ? (
          <Card className="text-center py-6 text-slate-500 text-sm">Syncing graded sessions...</Card>
        ) : interviews.length === 0 ? (
          <Card className="text-center py-6 text-slate-500 text-sm">No completed interview sessions available for comparison.</Card>
        ) : (
          <div className="flex flex-wrap gap-4">
            {interviews.map((item) => {
              const isSelected = selectedIds.includes(item._id);
              return (
                <button
                  key={item._id}
                  onClick={() => toggleSelect(item._id)}
                  className={`px-4 py-3 rounded-lg border text-left transition-all outline-none flex items-center gap-3 bg-[#111827] ${
                    isSelected
                      ? 'border-[#6366F1] shadow-[0_0_10px_rgba(99,102,241,0.15)] text-white'
                      : 'border-[#2A3347] text-slate-400 hover:border-slate-600'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                    isSelected ? 'border-[#6366F1] bg-[#6366F1]' : 'border-slate-600'
                  }`}>
                    {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold">{item.candidate?.name}</h4>
                    <span className="text-[10px] text-slate-500 capitalize">{item.job?.title}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Comparison Grid */}
      {comparedList.length === 0 ? (
        <Card className="text-center py-16 text-slate-500 text-sm">
          Select candidates above to load the comparison grids.
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-start">
          {comparedList.map((item) => {
            const evaluation = item.overallEvaluation;
            return (
              <Card key={item._id} className="flex flex-col gap-6 relative border-t-2 border-t-[#6366F1] hover:border-[#6366F1] hover:shadow-[0_0_20px_rgba(99,102,241,0.05)]">
                {/* Profile Header */}
                <div className="text-center border-b border-[#2A3347] pb-4">
                  <h3 className="text-base font-bold text-white leading-none">{item.candidate?.name}</h3>
                  <span className="text-xs text-slate-400 font-semibold block mt-1.5">{item.job?.title}</span>
                  {item.recruiterDecision && (
                    <Badge status={item.recruiterDecision} className="mt-3 text-[10px]" />
                  )}
                </div>

                {/* score ring */}
                <div className="flex justify-center">
                  <ScoreRing score={evaluation.overallScore} size={110} />
                </div>

                {/* Radar details */}
                <div className="border-t border-[#2A3347] pt-4">
                  <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest mb-2 block text-center">Radar Footprint</span>
                  <RadarChart scores={evaluation.scores} size={150} />
                </div>

                {/* Strengths & summary */}
                <div className="border-t border-[#2A3347] pt-4 flex flex-col gap-3.5">
                  <div>
                    <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest block mb-1">Key Strengths</span>
                    <ul className="text-xs text-slate-300 list-disc list-inside flex flex-col gap-1 leading-relaxed">
                      {evaluation.strengths.slice(0, 2).map((str: string, idx: number) => (
                        <li key={idx} className="truncate">{str}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <span className="text-[10px] text-purple-400 font-bold uppercase tracking-widest block mb-1">Summary Overview</span>
                    <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                      {evaluation.summary}
                    </p>
                  </div>
                </div>

                {/* inspection details */}
                <div className="border-t border-[#2A3347] pt-4">
                  <Link to={`/recruiter/interviews/${item._id}`} className="w-full">
                    <Button variant="secondary" size="sm" className="w-full gap-1">
                      Inspect Scorecard
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
};

export default CompareView;
