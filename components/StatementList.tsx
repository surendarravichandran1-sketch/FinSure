
import React, { useState, useRef, useEffect } from 'react';
import { Statement, Transaction, ProcessingStatus } from '../types';
import { parseBankStatement, extractPartyName } from '../services/gemini';

interface StatementListProps {
  statements: Statement[];
  onUpload: (stmt: Statement) => void;
  onUpdateStatements: (stmts: Statement[]) => void;
  onViewTransactions: (id: string) => void;
  transactions: Transaction[];
  onSetTransactions: (txs: Transaction[]) => void;
  keyword: string;
  orgId: string;
  userId: string;
}

const StatementList: React.FC<StatementListProps> = ({ 
  statements, onUpload, onUpdateStatements, onViewTransactions, 
  transactions, onSetTransactions, keyword, orgId, userId 
}) => {
  const [processingQueue, setProcessingQueue] = useState<string[]>([]);
  const [loadingStep, setLoadingStep] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadingMessages = [
    "Uploading batch...",
    "Gemini high-speed OCR active...",
    "Extracting line items...",
    "Reconciling ledger...",
    "Syncing dashboards..."
  ];

  const isProcessing = processingQueue.length > 0;

  useEffect(() => {
    let interval: number;
    if (isProcessing) {
      interval = window.setInterval(() => {
        setLoadingStep(prev => (prev + 1) % loadingMessages.length);
      }, 2000);
    } else {
      setLoadingStep(0);
    }
    return () => clearInterval(interval);
  }, [isProcessing]);

  const processFile = async (file: File) => {
    const reader = new FileReader();
    
    return new Promise<void>((resolve) => {
      reader.onload = async (event) => {
        const base64 = event.target?.result as string;
        const stmtId = Math.random().toString(36).substring(7);
        
        const newStmt: Statement = {
          id: stmtId,
          userId: userId,
          organizationId: orgId,
          originalFileUrl: base64,
          fileType: file.type.includes('pdf') ? 'pdf' : 'image',
          bankName: file.name,
          uploadDate: Date.now(),
          processingStatus: ProcessingStatus.PROCESSING
        };

        // Add to global state
        onUpload(newStmt);
        // Add to local queue for UI feedback
        setProcessingQueue(prev => [...prev, stmtId]);

        try {
          // Optimized Gemini Call
          const parsedData = await parseBankStatement(base64, file.type, keyword);
          
          const newTransactions: Transaction[] = parsedData.map(item => ({
            id: Math.random().toString(36).substring(7),
            statementId: stmtId,
            transactionDate: item.transactionDate || new Date().toISOString().split('T')[0],
            referenceText: item.referenceText || 'No narration',
            debitAmount: item.debitAmount || 0,
            creditAmount: item.creditAmount || 0,
            balance: item.balance || 0,
            identifiedPartyName: extractPartyName(item.referenceText || ''),
            isKeywordMatched: item.isKeywordMatched ?? (item.referenceText?.toLowerCase().includes(keyword.toLowerCase()) || false)
          }));

          onSetTransactions([...newTransactions, ...transactions]);
          
          onUpdateStatements(prev => prev.map(s => 
            s.id === stmtId ? { ...s, processingStatus: ProcessingStatus.COMPLETED, bankName: file.name.split('.')[0] } : s
          ));
        } catch (err) {
          console.error(`Processing failed for ${file.name}`, err);
          onUpdateStatements(prev => prev.map(s => 
            s.id === stmtId ? { ...s, processingStatus: ProcessingStatus.FAILED } : s
          ));
        } finally {
          setProcessingQueue(prev => prev.filter(id => id !== stmtId));
          resolve();
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    // Explicitly cast to File[] to fix unknown type errors
    const fileList = Array.from(files) as File[];
    
    // Validate all files
    const validFiles = fileList.filter(file => {
      if (file.size > 15 * 1024 * 1024) {
        alert(`${file.name} is too large (>15MB) and will be skipped.`);
        return false;
      }
      return true;
    });

    // Process in parallel with high-performance Gemini 3 Flash
    await Promise.all(validFiles.map(file => processFile(file)));

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-8">
      {/* Multi-Upload Area */}
      <div className="bg-white p-12 rounded-[2rem] border-2 border-dashed border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/5 transition-all group relative overflow-hidden shadow-sm">
        {isProcessing && (
           <div className="absolute inset-0 bg-white/90 backdrop-blur-md z-20 flex flex-col items-center justify-center">
              <div className="relative mb-6">
                <div className="w-16 h-16 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                   <span className="text-xs font-bold text-indigo-600">{processingQueue.length}</span>
                </div>
              </div>
              <p className="font-bold text-slate-800 text-lg">{loadingMessages[loadingStep]}</p>
              <p className="text-sm text-slate-500 mt-1">Processing {processingQueue.length} file{processingQueue.length > 1 ? 's' : ''} in parallel</p>
              
              <div className="mt-6 flex gap-1">
                 {processingQueue.map((_, i) => (
                    <div key={i} className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.1}s` }}></div>
                 ))}
              </div>
           </div>
        )}
        
        <div className="flex flex-col items-center text-center">
          <div className="w-24 h-24 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center text-4xl mb-6 group-hover:scale-110 group-hover:-rotate-3 transition-all duration-500 shadow-inner">
            <i className="fas fa-layer-group"></i>
          </div>
          <h3 className="text-2xl font-bold text-slate-900 mb-2">Batch Statement Processing</h3>
          <p className="text-slate-500 text-sm mb-10 max-w-md leading-relaxed">
            Select multiple PDFs or images. Our optimized pipeline analyzes entire batches concurrently for maximum efficiency.
          </p>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            className="hidden" 
            accept="image/*,application/pdf"
            multiple
          />
          <div className="flex gap-4">
            <button 
              disabled={isProcessing}
              onClick={() => fileInputRef.current?.click()}
              className={`px-10 py-4 rounded-2xl font-bold flex items-center gap-3 shadow-2xl transition-all ${
                isProcessing 
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none' 
                : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200 hover:-translate-y-1'
              }`}
            >
              <i className="fas fa-file-upload"></i>
              {isProcessing ? 'Processing Batch...' : 'Upload Multiple Files'}
            </button>
            <button className="px-6 py-4 bg-slate-50 text-slate-600 font-bold rounded-2xl hover:bg-slate-100 transition-colors border border-slate-200">
              <i className="fas fa-camera"></i>
            </button>
          </div>
        </div>
      </div>

      {/* Grid Display */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-2">
           <h3 className="font-bold text-slate-800 flex items-center gap-2">
             Recent Uploads
             <span className="bg-slate-100 text-slate-500 text-[10px] px-2 py-0.5 rounded-full">{statements.length}</span>
           </h3>
           <div className="flex gap-2">
              <button className="text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors">Clear All</button>
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {statements.map((stmt) => (
            <div key={stmt.id} className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden hover:shadow-2xl hover:border-indigo-100 transition-all group">
              <div className="p-6">
                <div className="flex justify-between items-start mb-6">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl transition-all group-hover:bg-opacity-100 ${
                    stmt.fileType === 'pdf' ? 'bg-rose-50 text-rose-500' : 'bg-sky-50 text-sky-500'
                  }`}>
                    <i className={`fas ${stmt.fileType === 'pdf' ? 'fa-file-pdf' : 'fa-file-image'}`}></i>
                  </div>
                  <div className={`text-[9px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest ${
                    stmt.processingStatus === ProcessingStatus.COMPLETED ? 'bg-emerald-50 text-emerald-600' :
                    stmt.processingStatus === ProcessingStatus.PROCESSING ? 'bg-amber-50 text-amber-600 animate-pulse' :
                    'bg-rose-50 text-rose-600'
                  }`}>
                    {stmt.processingStatus}
                  </div>
                </div>
                <h4 className="font-bold text-slate-800 truncate mb-1 text-lg group-hover:text-indigo-600 transition-colors">
                  {stmt.bankName}
                </h4>
                <p className="text-xs text-slate-400 flex items-center gap-2 mb-8 font-medium">
                  <i className="far fa-calendar-alt"></i>
                  {new Date(stmt.uploadDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </p>
                
                <div className="flex gap-3">
                  <button 
                    onClick={() => onViewTransactions(stmt.id)}
                    disabled={stmt.processingStatus !== ProcessingStatus.COMPLETED}
                    className="flex-1 bg-slate-900 hover:bg-black text-white py-3.5 rounded-2xl text-sm font-bold transition-all disabled:opacity-20 disabled:cursor-not-allowed shadow-xl shadow-slate-200 active:scale-95"
                  >
                    Analyze Details
                  </button>
                  <button className="w-12 bg-slate-50 hover:bg-slate-100 text-slate-400 rounded-2xl transition-all flex items-center justify-center hover:text-slate-600">
                    <i className="fas fa-trash-alt text-xs"></i>
                  </button>
                </div>
              </div>
            </div>
          ))}
          {statements.length === 0 && (
             <div className="col-span-full py-20 text-center bg-slate-50/50 rounded-[2rem] border border-dashed border-slate-200">
                <div className="text-slate-300 text-5xl mb-4">
                   <i className="fas fa-inbox"></i>
                </div>
                <p className="text-slate-400 font-medium">No statements uploaded yet.</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StatementList;
