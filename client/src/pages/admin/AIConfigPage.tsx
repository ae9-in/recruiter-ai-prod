import React, { useEffect, useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import adminService from '../../services/adminService';
import { useToast } from '../../hooks/useToast';
import { Cpu, Save } from 'lucide-react';

export const AIConfigPage: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // AI Configuration states
  const [techWeight, setTechWeight] = useState(40);
  const [commWeight, setCommWeight] = useState(30);
  const [confWeight, setConfWeight] = useState(15);
  const [relWeight, setRelWeight] = useState(10);
  const [aptWeight, setAptWeight] = useState(5);

  const [followUpThreshold, setFollowUpThreshold] = useState(60);
  const [selectedModel, setSelectedModel] = useState('gpt-4o');
  const [evaluationPrompt, setEvaluationPrompt] = useState('');

  useEffect(() => {
    fetchAIConfig();
  }, []);

  const fetchAIConfig = async () => {
    try {
      setLoading(true);
      const res = await adminService.getAIConfig();
      const { weights, followUpThreshold, selectedModel, evaluationPrompt } = res.data;
      
      setTechWeight(weights.technical);
      setCommWeight(weights.communication);
      setConfWeight(weights.confidence);
      setRelWeight(weights.relevance);
      setAptWeight(weights.aptitude);
      
      setFollowUpThreshold(followUpThreshold);
      setSelectedModel(selectedModel);
      setEvaluationPrompt(evaluationPrompt);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const sum = techWeight + commWeight + confWeight + relWeight + aptWeight;
    if (sum !== 100) {
      showToast(`Weights must sum to exactly 100%. Current sum: ${sum}%`, 'warning');
      return;
    }

    setSaving(true);
    try {
      await adminService.updateAIConfig({
        weights: {
          technical: techWeight,
          communication: commWeight,
          confidence: confWeight,
          relevance: relWeight,
          aptitude: aptWeight,
        },
        followUpThreshold,
        selectedModel,
        evaluationPrompt,
      });
      showToast('AI evaluation configurations saved successfully!', 'success');
      fetchAIConfig();
    } catch (err: any) {
      showToast('Failed to save AI config.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Card className="text-center py-12 text-slate-500 text-sm">Synchronizing AI weights configs...</Card>;
  }

  return (
    <>
      <PageHeader
        title="AI Configuration Room"
        description="Edit scoring weights matrices and LLM prompt setups."
      />

      <form onSubmit={handleSave} className="flex flex-col gap-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left weights panel */}
          <Card className="flex flex-col gap-5">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-[#2A3347] pb-2.5">
              Evaluation Scoring weights (%)
            </h3>

            <Input type="number" label="Technical Knowledge" value={techWeight} onChange={(e) => setTechWeight(parseInt(e.target.value, 10))} min={0} max={100} required />
            <Input type="number" label="Communication" value={commWeight} onChange={(e) => setCommWeight(parseInt(e.target.value, 10))} min={0} max={100} required />
            <Input type="number" label="Confidence" value={confWeight} onChange={(e) => setConfWeight(parseInt(e.target.value, 10))} min={0} max={100} required />
            <Input type="number" label="Relevance" value={relWeight} onChange={(e) => setRelWeight(parseInt(e.target.value, 10))} min={0} max={100} required />
            <Input type="number" label="Aptitude" value={aptWeight} onChange={(e) => setAptWeight(parseInt(e.target.value, 10))} min={0} max={100} required />

            <div className="border-t border-[#2A3347] pt-4 text-xs font-semibold text-slate-400 flex justify-between items-center">
              <span>Weights Total:</span>
              <span className={techWeight + commWeight + confWeight + relWeight + aptWeight === 100 ? 'text-emerald-400' : 'text-rose-500'}>
                {techWeight + commWeight + confWeight + relWeight + aptWeight}%
              </span>
            </div>
          </Card>

          {/* Prompt configs and model picker */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <Card className="flex flex-col gap-5">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-[#2A3347] pb-2.5">
                Model Parameters
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  label="Grading Model Engine"
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  options={[
                    { value: 'gpt-4o', label: 'GPT-4o (Recommended)' },
                    { value: 'gpt-4o-mini', label: 'GPT-4o-mini' },
                    { value: 'claude-3-5-sonnet', label: 'Claude 3.5 Sonnet' },
                  ]}
                />

                <Input
                  type="number"
                  label="Follow-up Trigger Threshold (%)"
                  value={followUpThreshold}
                  onChange={(e) => setFollowUpThreshold(parseInt(e.target.value, 10))}
                  min={0}
                  max={100}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                  System evaluation Prompt Template
                </label>
                <textarea
                  value={evaluationPrompt}
                  onChange={(e) => setEvaluationPrompt(e.target.value)}
                  placeholder="Paste LLM system instructions for evaluation output..."
                  className="w-full h-40 bg-[#111827] text-slate-200 border border-[#2A3347] rounded-lg p-4 text-xs font-mono focus:border-[#6366F1] outline-none"
                  required
                />
              </div>
            </Card>

            <div className="flex justify-end">
              <Button type="submit" loading={saving} className="gap-2 px-8">
                <Save className="w-4 h-4" />
                Save AI Configuration
              </Button>
            </div>
          </div>
        </div>
      </form>
    </>
  );
};

export default AIConfigPage;
