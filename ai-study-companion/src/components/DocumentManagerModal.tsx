import React, { useState } from 'react';
import { Upload, FileText, CheckCircle2, AlertCircle, Layers, X, BookOpen, Trash2 } from 'lucide-react';
import { StudyDocument } from '../types';

interface DocumentManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  documents: StudyDocument[];
  activeDocument: StudyDocument | null;
  onSelectDocument: (doc: StudyDocument) => void;
  onAddDocument: (doc: StudyDocument) => void;
  onDeleteDocument: (docId: string) => void;
}

export const DocumentManagerModal: React.FC<DocumentManagerModalProps> = ({
  isOpen,
  onClose,
  documents,
  activeDocument,
  onSelectDocument,
  onAddDocument,
  onDeleteDocument,
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'paste' | 'library'>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [pasteTitle, setPasteTitle] = useState('');
  const [pasteContent, setPasteContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedChunkPreview, setSelectedChunkPreview] = useState<number | null>(0);

  if (!isOpen) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setError(null);
    setLoading(true);

    try {
      if (selectedFile.type === 'application/pdf') {
        const reader = new FileReader();
        reader.onload = async () => {
          const base64String = (reader.result as string).split(',')[1];
          await processPdfBase64(base64String, selectedFile.name);
        };
        reader.readAsDataURL(selectedFile);
      } else {
        // Plain text file or markdown
        const reader = new FileReader();
        reader.onload = async () => {
          const text = reader.result as string;
          await processRawText(text, selectedFile.name);
        };
        reader.readAsText(selectedFile);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to process file');
      setLoading(false);
    }
  };

  const processPdfBase64 = async (pdfBase64: string, fileName: string) => {
    try {
      const res = await fetch('/api/pdf/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pdfBase64, fileName }),
      });

      const contentType = res.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await res.text();
        throw new Error(`Server returned error (${res.status}): ${text.replace(/<[^>]*>/g, '').slice(0, 150) || 'Unknown server error'}`);
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to extract PDF text');

      const newDoc: StudyDocument = {
        id: `pdf-${Date.now()}`,
        title: data.title || fileName,
        content: data.text,
        chunks: data.chunks,
        fileSize: `${(data.charCount / 1024).toFixed(1)} KB`,
        sourceType: 'uploaded_pdf',
        createdAt: new Date().toISOString(),
      };

      onAddDocument(newDoc);
      onSelectDocument(newDoc);
      setLoading(false);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Error processing PDF');
      setLoading(false);
    }
  };

  const processRawText = async (text: string, title: string) => {
    try {
      const res = await fetch('/api/pdf/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ textInput: text, fileName: title }),
      });

      const contentType = res.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const rawErrText = await res.text();
        throw new Error(`Server returned error (${res.status}): ${rawErrText.replace(/<[^>]*>/g, '').slice(0, 150) || 'Unknown server error'}`);
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to index text');

      const newDoc: StudyDocument = {
        id: `text-${Date.now()}`,
        title: title || 'Pasted Study Notes',
        content: data.text,
        chunks: data.chunks,
        fileSize: `${(data.charCount / 1024).toFixed(1)} KB`,
        sourceType: 'pasted_text',
        createdAt: new Date().toISOString(),
      };

      onAddDocument(newDoc);
      onSelectDocument(newDoc);
      setLoading(false);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Error processing notes');
      setLoading(false);
    }
  };

  const handlePasteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pasteContent.trim()) {
      setError('Please paste or type study material content.');
      return;
    }
    setLoading(true);
    setError(null);
    processRawText(pasteContent, pasteTitle.trim() || 'Custom Study Notes');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
          <div className="flex items-center space-x-2">
            <BookOpen className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-bold text-white">Study Material Indexer (RAG)</h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-800 px-6 bg-slate-950/40">
          <button
            onClick={() => setActiveTab('upload')}
            className={`py-3 px-4 font-medium text-xs border-b-2 transition flex items-center gap-2 ${
              activeTab === 'upload'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Upload className="w-4 h-4" />
            Upload PDF / TXT
          </button>
          <button
            onClick={() => setActiveTab('paste')}
            className={`py-3 px-4 font-medium text-xs border-b-2 transition flex items-center gap-2 ${
              activeTab === 'paste'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="w-4 h-4" />
            Paste Study Notes
          </button>
          <button
            onClick={() => setActiveTab('library')}
            className={`py-3 px-4 font-medium text-xs border-b-2 transition flex items-center gap-2 ${
              activeTab === 'library'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-4 h-4" />
            Active Library ({documents.length})
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {error && (
            <div className="p-3 bg-red-950/50 border border-red-800/80 rounded-xl text-red-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {activeTab === 'upload' && (
            <div className="space-y-4">
              <label className="border-2 border-dashed border-slate-700 hover:border-indigo-500/80 bg-slate-950/50 hover:bg-slate-900/80 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition group">
                <div className="w-12 h-12 rounded-full bg-indigo-950/80 border border-indigo-800/50 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition">
                  <Upload className="w-6 h-6" />
                </div>
                <p className="mt-3 font-semibold text-sm text-slate-200">
                  Click or drag PDF / Text file here
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Supports .pdf, .txt, .md files (Auto-chunks at 1,000 characters)
                </p>
                <input
                  type="file"
                  accept=".pdf,.txt,.md"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={loading}
                />
              </label>

              {loading && (
                <div className="p-4 bg-indigo-950/30 border border-indigo-800/50 rounded-xl text-indigo-200 text-xs flex items-center justify-center gap-3">
                  <div className="w-4 h-4 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                  <span>Extracting text & creating vector chunks for RAG indexing...</span>
                </div>
              )}
            </div>
          )}

          {activeTab === 'paste' && (
            <form onSubmit={handlePasteSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Document Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Chapter 4: Neural Networks & Backpropagation"
                  value={pasteTitle}
                  onChange={(e) => setPasteTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Study Material Content
                </label>
                <textarea
                  rows={8}
                  placeholder="Paste lecture notes, textbook chapters, or syllabus text here..."
                  value={pasteContent}
                  onChange={(e) => setPasteContent(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-2.5 rounded-xl shadow transition flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Indexing Chunks...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Index Notes into Vector Engine</span>
                  </>
                )}
              </button>
            </form>
          )}

          {activeTab === 'library' && (
            <div className="space-y-4">
              <div className="space-y-2">
                {documents.map((doc) => {
                  const isActive = activeDocument?.id === doc.id;
                  return (
                    <div
                      key={doc.id}
                      className={`p-3.5 rounded-xl border transition flex items-center justify-between ${
                        isActive
                          ? 'bg-indigo-950/40 border-indigo-500/80 text-white'
                          : 'bg-slate-950/60 border-slate-800/80 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center space-x-3 overflow-hidden">
                        <FileText className={`w-5 h-5 shrink-0 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`} />
                        <div className="truncate">
                          <h4 className="font-semibold text-xs truncate">{doc.title}</h4>
                          <p className="text-[10px] text-slate-400">
                            {doc.chunks.length} chunks • {doc.content.length.toLocaleString()} characters • {doc.sourceType.replace('_', ' ')}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 shrink-0">
                        {!isActive && (
                          <button
                            onClick={() => {
                              onSelectDocument(doc);
                              onClose();
                            }}
                            className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-xs font-medium rounded-lg text-slate-200 transition"
                          >
                            Set Active
                          </button>
                        )}
                        {isActive && (
                          <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-semibold rounded-lg flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Active Context
                          </span>
                        )}
                        {doc.sourceType !== 'sample_note' && (
                          <button
                            onClick={() => onDeleteDocument(doc.id)}
                            className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-slate-800 rounded-lg transition"
                            title="Delete document"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Chunk Inspector Preview */}
              {activeDocument && activeDocument.chunks.length > 0 && (
                <div className="mt-6 pt-4 border-t border-slate-800">
                  <h4 className="text-xs font-bold text-slate-300 mb-2 flex items-center gap-2">
                    <Layers className="w-4 h-4 text-indigo-400" /> Chunk Vector Inspector (
                    {activeDocument.chunks.length} Chunks)
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="max-h-44 overflow-y-auto bg-slate-950 border border-slate-800 rounded-xl p-2 space-y-1 text-xs">
                      {activeDocument.chunks.map((chunk, i) => (
                        <button
                          key={chunk.id}
                          onClick={() => setSelectedChunkPreview(i)}
                          className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] truncate flex justify-between items-center ${
                            selectedChunkPreview === i
                              ? 'bg-indigo-600 text-white font-medium'
                              : 'text-slate-400 hover:bg-slate-900'
                          }`}
                        >
                          <span>Chunk #{i + 1}</span>
                          <span className="text-[10px] opacity-70">{chunk.text.length} chars</span>
                        </button>
                      ))}
                    </div>

                    <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-300 text-[11px] font-mono overflow-y-auto max-h-44 leading-relaxed">
                      {selectedChunkPreview !== null && activeDocument.chunks[selectedChunkPreview] ? (
                        <>
                          <div className="text-[10px] text-indigo-400 font-semibold mb-1 pb-1 border-b border-slate-800 flex justify-between">
                            <span>Index Range: [{activeDocument.chunks[selectedChunkPreview].startChar} - {activeDocument.chunks[selectedChunkPreview].endChar}]</span>
                          </div>
                          <p className="whitespace-pre-wrap">{activeDocument.chunks[selectedChunkPreview].text}</p>
                        </>
                      ) : (
                        <span className="text-slate-500 italic">Select a chunk to view chunk payload text.</span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
