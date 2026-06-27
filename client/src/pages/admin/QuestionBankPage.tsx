import React, { useEffect, useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Table, TableRow, TableCell } from '../../components/ui/Table';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import adminService from '../../services/adminService';
import { useToast } from '../../hooks/useToast';
import { Database, Plus, FileSpreadsheet, Trash2 } from 'lucide-react';

export const QuestionBankPage: React.FC = () => {
  const { showToast } = useToast();
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isCsvOpen, setIsCsvOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form states
  const [text, setText] = useState('');
  const [category, setCategory] = useState<'technical' | 'hr' | 'aptitude' | 'communication' | 'situational'>('technical');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [expectedAnswer, setExpectedAnswer] = useState('');
  const [timeLimit, setTimeLimit] = useState(60);
  const [csvData, setCsvData] = useState('');

  // Filters
  const [categoryFilter, setCategoryFilter] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('');

  useEffect(() => {
    fetchQuestions();
  }, [categoryFilter, difficultyFilter]);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const res = await adminService.listQuestions({
        category: categoryFilter || undefined,
        difficulty: difficultyFilter || undefined,
      });
      setQuestions(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text) {
      showToast('Question text cannot be empty.', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      await adminService.createQuestion({
        text,
        category,
        difficulty,
        expectedAnswer: expectedAnswer || null,
        timeLimitSeconds: timeLimit,
      });

      showToast('Question created successfully!', 'success');
      setIsCreateOpen(false);
      
      // Clear forms
      setText('');
      setExpectedAnswer('');
      setTimeLimit(60);

      fetchQuestions();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Creation failed.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCsvImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvData) {
      showToast('CSV data is empty.', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      await adminService.importQuestionsCsv(csvData);
      showToast('Questions bulk imported successfully!', 'success');
      setIsCsvOpen(false);
      setCsvData('');
      fetchQuestions();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Bulk import failed.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this question from question bank?')) return;
    try {
      await adminService.deleteQuestion(id);
      showToast('Question deleted.', 'success');
      fetchQuestions();
    } catch (e) {
      showToast('Deletion failed.', 'error');
    }
  };

  return (
    <>
      <PageHeader
        title="Question Bank"
        description="Maintain category-specific questions and follow-ups."
        actions={
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setIsCsvOpen(true)} className="gap-2">
              <FileSpreadsheet className="w-4 h-4" />
              CSV Bulk Import
            </Button>
            <Button onClick={() => setIsCreateOpen(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              Create Question
            </Button>
          </div>
        }
      />

      {/* Filters */}
      <Card className="flex flex-col md:flex-row gap-4 mb-8">
        <Select
          label="Category Filter"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          options={[
            { value: '', label: 'All Categories' },
            { value: 'technical', label: 'Technical' },
            { value: 'hr', label: 'HR General' },
            { value: 'aptitude', label: 'Aptitude' },
            { value: 'communication', label: 'Communication' },
            { value: 'situational', label: 'Situational' },
          ]}
          className="md:w-64"
        />

        <Select
          label="Difficulty Filter"
          value={difficultyFilter}
          onChange={(e) => setDifficultyFilter(e.target.value)}
          options={[
            { value: '', label: 'All Difficulties' },
            { value: 'easy', label: 'Easy' },
            { value: 'medium', label: 'Medium' },
            { value: 'hard', label: 'Hard' },
          ]}
          className="md:w-64"
        />
      </Card>

      {loading ? (
        <Card className="text-center py-12 text-slate-500 text-sm">Retrieving question banks...</Card>
      ) : questions.length === 0 ? (
        <Card className="text-center py-12 text-slate-500 text-sm">No questions match parameters.</Card>
      ) : (
        <Table headers={['Question Prompt', 'Category', 'Difficulty', 'Timer Limit', 'Actions']}>
          {questions.map((q) => (
            <TableRow key={q._id}>
              <TableCell className="font-semibold text-white max-w-md truncate">{q.text}</TableCell>
              <TableCell className="capitalize">{q.category}</TableCell>
              <TableCell className="capitalize text-xs font-bold text-slate-300">{q.difficulty}</TableCell>
              <TableCell>{q.timeLimitSeconds} seconds</TableCell>
              <TableCell>
                <Button variant="ghost" size="sm" onClick={() => handleDelete(q._id)} className="text-rose-500 hover:text-rose-400 gap-1">
                  <Trash2 className="w-4 h-4" /> Delete
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </Table>
      )}

      {/* Create Question Modal */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create Question Bank Entry">
        <form onSubmit={handleCreate} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Evaluation Category"
              value={category}
              onChange={(e) => setCategory(e.target.value as any)}
              options={[
                { value: 'technical', label: 'Technical' },
                { value: 'hr', label: 'HR General' },
                { value: 'aptitude', label: 'Aptitude' },
                { value: 'communication', label: 'Communication' },
                { value: 'situational', label: 'Situational' },
              ]}
            />

            <Select
              label="Difficulty Rating"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as any)}
              options={[
                { value: 'easy', label: 'Easy' },
                { value: 'medium', label: 'Medium' },
                { value: 'hard', label: 'Hard' },
              ]}
            />
          </div>

          <Input
            type="number"
            label="Question Timer (seconds)"
            value={timeLimit}
            onChange={(e) => setTimeLimit(parseInt(e.target.value, 10))}
            min={10}
            required
          />

          <div>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">Question Prompt Text</label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter the question candidates will be asked..."
              className="w-full h-20 bg-[#111827] text-white border border-[#2A3347] rounded-lg px-4 py-3 text-sm focus:border-[#6366F1] outline-none placeholder-slate-600"
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">Expected Answer (For AI reference)</label>
            <textarea
              value={expectedAnswer}
              onChange={(e) => setExpectedAnswer(e.target.value)}
              placeholder="Provide reference bullet points for AI grading models..."
              className="w-full h-24 bg-[#111827] text-white border border-[#2A3347] rounded-lg px-4 py-3 text-sm focus:border-[#6366F1] outline-none placeholder-slate-600"
            />
          </div>

          <Button type="submit" loading={isSubmitting} className="w-full mt-2">
            Confirm Creation
          </Button>
        </form>
      </Modal>

      {/* CSV Import Modal */}
      <Modal isOpen={isCsvOpen} onClose={() => setIsCsvOpen(false)} title="Bulk Import CSV Questions">
        <form onSubmit={handleCsvImport} className="flex flex-col gap-4">
          <p className="text-xs text-slate-400 leading-relaxed">
            Enter CSV rows matching format: <br />
            <code className="text-indigo-400 font-mono">"Question prompt",category,difficulty,"Reference answer",timerSeconds</code>
          </p>
          <textarea
            value={csvData}
            onChange={(e) => setCsvData(e.target.value)}
            placeholder={`"Describe what CORS is in modern systems",technical,medium,"Cross Origin Resource Sharing allows clients to...",60`}
            className="w-full h-40 bg-[#111827] text-slate-200 border border-[#2A3347] rounded-lg p-4 text-xs font-mono focus:border-[#6366F1] outline-none"
            required
          />
          <Button type="submit" loading={isSubmitting} className="w-full mt-2">
            Parse and Import Rows
          </Button>
        </form>
      </Modal>
    </>
  );
};

export default QuestionBankPage;
