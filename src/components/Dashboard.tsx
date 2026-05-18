import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FolderOpen, Network, Plus, Search, ChevronRight, Settings2, MoreVertical, Calendar, FileText, Edit2, MoveRight, Trash2, Box, Sparkles } from 'lucide-react';
import { cn } from '../lib/utils';
import { SettingsModal } from './SettingsModal';
import { NewItemModal } from './NewItemModal';
import { AiImportModal } from './AiImportModal';
import { DocumentManager, DocumentItem } from './DocumentManager';
import { GlobalMetrics } from './GlobalMetrics';
import { useSupabase } from '../hooks/useSupabase';
import { supabase } from '../lib/supabase';

export interface ProcessItem {
  id: string;
  title: string;
  description: string;
  type: 'folder' | 'map' | 'markdown' | 'sector3d';
  updatedAt: string;
  items?: ProcessItem[]; // For folders
  content?: string; // For markdown
  parent_id?: string | null;
}

const initialData: ProcessItem[] = [
  {
    id: 'f1',
    title: 'Processos de Usinagem',
    description: 'Mapas relacionados à célula CNC e tornos.',
    type: 'folder',
    updatedAt: 'Hoje, 10:30',
    items: [
      {
        id: 'm1',
        title: 'Célula de Usinagem 04 - Eixos',
        description: 'Fluxo completo IATF 16949 para eixos de transmissão.',
        type: 'map',
        updatedAt: 'Hoje, 10:32',
      },
      {
        id: 'm2',
        title: 'Torno CNC - Flanges',
        description: 'Processo simplificado de torneamento.',
        type: 'map',
        updatedAt: 'Ontem',
      },
      {
        id: 'md1',
        title: 'Diretrizes de Qualidade - Usinagem',
        description: 'Regras de inspeção e tolerâncias para todas as células de usinagem.',
        type: 'markdown',
        updatedAt: 'Ontem, 16:45',
        content: '# Diretrizes de Qualidade\\n\\nEstas são as diretrizes gerais para o processo de usinagem e inspeção de tolerâncias.\\n\\n## Regras Essenciais\\n- Manter a rugosidade Ra < 1.6 nas faces de vedação.\\n- Inspecionar a cada 50 peças ou troca de inserto (o que ocorrer primeiro).\\n\\n| Parâmetro | Tolerância | Frequência de Medição |\\n| :--- | :--- | :--- |\\n| Diâmetro Externo | +/- 0.05mm | 100% |\\n| Comprimento | +/- 0.10mm | A cada setup |\\n\\n### Referências IATF\\n- IATF 8.5.1\\n- IATF 9.1.1'
      }
    ]
  },
  {
    id: 'f2',
    title: 'Montagem Final',
    description: 'Linhas de montagem e testes.',
    type: 'folder',
    updatedAt: 'Há 3 dias',
    items: [
      {
        id: 'm3',
        title: 'Linha A - Montagem de Motores',
        description: 'Processo de montagem de motores elétricos.',
        type: 'map',
        updatedAt: 'Há 3 dias',
      },
      {
        id: 's3d_1',
        title: '3D - Layout da Montagem',
        description: 'Gêmeo digital e layout 3D da linha de montagem com indicadores em tempo real.',
        type: 'sector3d',
        updatedAt: 'Há 1 hora',
      }
    ]
  },
  {
    id: 'md2',
    title: 'Ideias para Melhoria Contínua',
    description: 'Rascunho de ideias para o comitê de inovação da produção.',
    type: 'markdown',
    updatedAt: 'Há 1 semana',
    content: '# Melhoria Contínua (Kaizen)\\n\\nIdeias levantadas durante o *Gemba Walk*:\\n\\n1. **Redução de Setup na Linha A**\\n   - Criar gabarito rápido para ajuste dos guias.\\n   - Identificar ferramentas de setup com cores.\\n\\n2. **Logística Inbound**\\n   - Sincronização via EDI com o fornecedor X.\\n   - Kanban visual com tags RFID para embalagens retornáveis.'
  },
  {
    id: 'm4',
    title: 'Processo de Logística Inbound',
    description: 'Recebimento e inspeção de matéria-prima.',
    type: 'map',
    updatedAt: 'Semana passada',
  }
];

interface DashboardProps {
  onOpenMap: (mapId: string, mapTitle: string) => void;
  onOpenMarkdown: (mdId: string, mdTitle: string, mdContent: string) => void;
  onOpenSector3D: (id: string, title: string) => void;
}

export function Dashboard({ onOpenMap, onOpenMarkdown, onOpenSector3D }: DashboardProps) {
  const { items, setItems, documents, setDocuments, loading, refreshData } = useSupabase();
  const [currentFolder, setCurrentFolder] = useState<ProcessItem | null>(null);
  const [folderTab, setFolderTab] = useState<'items' | 'docs'>('items');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isNewItemOpen, setIsNewItemOpen] = useState(false);
  const [modalInitialType, setModalInitialType] = useState<'map' | 'folder' | 'markdown' | 'sector3d'>('map');
  const [isAiImportOpen, setIsAiImportOpen] = useState(false);
  
  // Context Menu state
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = () => setOpenMenuId(null);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const displayItems = currentFolder ? currentFolder.items || [] : items;
  
  const filteredItems = displayItems.filter(item => 
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    item.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getCountByType = (type: string) => {
    let count = 0;
    items.forEach(item => {
      if (item.type === type) count++;
      if (item.type === 'folder' && item.items) {
        count += item.items.filter(i => i.type === type).length;
      }
    });
    return count;
  };

  const mappedProcessesCount = getCountByType('map');
  const ideasCount = getCountByType('markdown');
  const expiringDocsCount = documents.filter(d => d.status === 'expiring').length;
  // Calculate mock compliance score (just as an example based on existing valid docs ratio)
  const validDocsCount = documents.filter(d => d.status === 'valid').length;
  const complianceScore = documents.length > 0 ? Math.round((validDocsCount / documents.length) * 100) : 100;

  const handleItemClick = (item: ProcessItem) => {
    if (item.type === 'folder') {
      setCurrentFolder(item);
      setSearchQuery('');
    } else if (item.type === 'map') {
      onOpenMap(item.id, item.title);
    } else if (item.type === 'markdown') {
      onOpenMarkdown(item.id, item.title, item.content || '');
    } else if (item.type === 'sector3d') {
      onOpenSector3D(item.id, item.title);
    }
  };

  const handleCreateItem = async (data: { title: string; description: string; type: 'map' | 'folder' | 'markdown' | 'sector3d' }) => {
    // optimistic
    const newItem: ProcessItem = {
      id: Math.random().toString(),
      title: data.title,
      description: data.description,
      type: data.type,
      updatedAt: 'Agora mesmo',
      items: data.type === 'folder' ? [] : undefined,
      content: data.type === 'markdown' ? '# Novo Documento\n\nComece a editar aqui...' : undefined
    };

    let parentId = null;

    if (currentFolder) {
      parentId = currentFolder.id;
      setItems(items.map(f => {
        if (f.id === currentFolder.id) {
          const newFolderItems = [...(f.items || []), newItem];
          setCurrentFolder({ ...f, items: newFolderItems });
          return { ...f, items: newFolderItems };
        }
        return f;
      }));
    } else {
      setItems([...items, newItem]);
    }

    try {
      await supabase.from('process_items').insert({
        title: data.title,
        description: data.description,
        type: data.type,
        parent_id: parentId,
        tags: []
      });
      refreshData();
    } catch(err) {
      console.error('Error creating item', err);
    }
  };

  const handleDeleteItem = async (id: string) => {
    if(!confirm("Atenção, deseja remover este item?")) return;
    
    // Optimistic delete
    if (currentFolder) {
      setItems(items.map(f => {
        if (f.id === currentFolder.id) {
          const newFolderItems = f.items ? f.items.filter(i => i.id !== id) : [];
          setCurrentFolder({ ...f, items: newFolderItems });
          return { ...f, items: newFolderItems };
        }
        return f;
      }));
    } else {
      setItems(items.filter(i => i.id !== id));
    }
    
    await supabase.from('process_items').delete().eq('id', id);
    refreshData();
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 300, damping: 24 } }
  };

  return (
    <div className="w-full h-screen bg-[#0f172a] text-slate-100 flex flex-col font-sans overflow-hidden relative">
      {/* Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-indigo-600/20 rounded-full blur-[140px] pointer-events-none z-0"></div>

      {/* Header */}
      <header className="h-20 flex items-center justify-between px-10 bg-white/[0.02] backdrop-blur-3xl border-b border-white/5 z-10 sticky top-0 relative">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20 hover:scale-105 active:scale-95 transition-all text-white border border-white/20"
            title="Configurações e Acessos"
          >
            <Settings2 size={24} />
          </button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight inline-flex items-center gap-2">
              Tecno <span className="text-blue-400 font-light">Mapper</span>
            </h1>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-widest mt-0.5">Gerenciamento de Workspace</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-400 transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Buscar processos..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-72 bg-white/5 border border-white/10 rounded-full pl-10 pr-4 py-2.5 text-sm outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all placeholder:text-slate-500"
            />
          </div>
          <button 
            onClick={() => setIsAiImportOpen(true)}
            className="h-10 px-4 bg-purple-600/20 text-purple-400 hover:bg-purple-600/30 border border-purple-500/30 font-bold text-sm rounded-full flex items-center gap-2 transition-all"
          >
            <Sparkles size={16} /> Importar com IA
          </button>
          <button 
            onClick={() => {
              setModalInitialType('map');
              setIsNewItemOpen(true);
            }}
            className="h-10 px-5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm rounded-full flex items-center gap-2 transition-all shadow-lg shadow-blue-500/20 hover:scale-105 active:scale-95"
          >
            <Plus size={18} /> Novo Item
          </button>
          <div 
            onClick={() => setIsSettingsOpen(true)}
            className="w-10 h-10 rounded-full bg-slate-800 border border-white/10 overflow-hidden flex items-center justify-center cursor-pointer hover:border-white/30 transition-colors shadow-inner"
          >
            <span className="text-xs font-bold text-slate-300">DC</span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-10 z-10 custom-scrollbar">
        <div className="max-w-7xl mx-auto">
          
          {/* Breadcrumb Navigation */}
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <button 
                onClick={() => {
                  setCurrentFolder(null);
                  setFolderTab('items');
                }}
                className={cn("hover:text-blue-400 transition-colors", !currentFolder ? "text-blue-400" : "text-slate-500")}
              >
                Meus Processos
              </button>
              <AnimatePresence>
                {currentFolder && (
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="flex items-center gap-2"
                  >
                    <ChevronRight size={16} className="text-slate-600" />
                    <span className="text-blue-400">{currentFolder.title}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            <div className="flex items-center gap-2 p-1 bg-white/5 rounded-xl border border-white/10 w-max">
              <button 
                onClick={() => setFolderTab('items')}
                className={cn("px-4 py-2 rounded-lg text-sm font-semibold transition-all", folderTab === 'items' ? "bg-white/10 text-white shadow-sm" : "text-slate-400 hover:text-white")}
              >
                {currentFolder ? 'Sub-itens' : 'Visão Geral'}
              </button>
              <button 
                onClick={() => setFolderTab('docs')}
                className={cn("px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2", folderTab === 'docs' ? "bg-white/10 text-white shadow-sm" : "text-slate-400 hover:text-white")}
              >
                <FileText size={16} /> Central de Documentos
              </button>
            </div>
          </div>

          {(!currentFolder && folderTab === 'items') && (
            <GlobalMetrics 
              mappedProcessesCount={mappedProcessesCount} 
              expiringDocsCount={expiringDocsCount}
              ideasCount={ideasCount}
              complianceScore={complianceScore}
              onAddProcess={() => {
                setModalInitialType('map');
                setIsNewItemOpen(true);
              }}
              onAddIdea={() => {
                setModalInitialType('markdown');
                setIsNewItemOpen(true);
              }}
              onViewDocs={() => {
                setFolderTab('docs');
              }}
            />
          )}

          {folderTab === 'docs' ? (
            <DocumentManager documents={documents} setDocuments={setDocuments} refreshData={refreshData} />
          ) : filteredItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500">
              <Search size={48} className="mb-4 opacity-20" />
              <p>Nenhum resultado encontrado.</p>
            </div>
          ) : (
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="show"
              key={currentFolder ? currentFolder.id : 'root'}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              {filteredItems.map(item => (
                <motion.div
                  key={item.id}
                  variants={itemVariants}
                  onClick={() => handleItemClick(item)}
                  className="group relative h-48 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 cursor-pointer hover:bg-white/10 hover:border-white/20 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 flex flex-col justify-between"
                >
                  {/* Item Icon & Actions */}
                  <div className="flex items-start justify-between">
                    <div className={cn(
                      "w-12 h-12 rounded-xl flex items-center justify-center shadow-inner",
                      item.type === 'folder' ? "bg-amber-500/20 text-amber-400" : 
                      item.type === 'markdown' ? "bg-emerald-500/20 text-emerald-400" : 
                      item.type === 'sector3d' ? "bg-purple-500/20 text-purple-400" : 
                      "bg-blue-500/20 text-blue-400"
                    )}>
                      {item.type === 'folder' ? <FolderOpen size={24} /> : 
                       item.type === 'markdown' ? <FileText size={24} /> : 
                       item.type === 'sector3d' ? <Box size={24} /> : 
                       <Network size={24} />}
                    </div>
                    <div className="relative">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuId(openMenuId === item.id ? null : item.id);
                        }}
                        className={cn(
                          "p-2 text-slate-500 hover:text-white transition-opacity rounded-full hover:bg-white/10",
                          openMenuId === item.id ? "opacity-100 bg-white/10 text-white" : "opacity-0 group-hover:opacity-100"
                        )}
                      >
                        <MoreVertical size={18} />
                      </button>

                      <AnimatePresence>
                        {openMenuId === item.id && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: -10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: -10 }}
                            transition={{ duration: 0.15 }}
                            className="absolute right-0 top-full mt-2 w-48 bg-[#1e293b] border border-white/10 rounded-xl shadow-xl z-20 overflow-hidden"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="p-1">
                              <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors">
                                <Edit2 size={16} /> Renomear
                              </button>
                              <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors">
                                <MoveRight size={16} /> Mover para...
                              </button>
                              <div className="h-px bg-white/5 my-1 mx-2" />
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteItem(item.id);
                                }}
                                className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                              >
                                <Trash2 size={16} /> Excluir
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Info */}
                  <div>
                    <h3 className="text-lg font-bold text-white mb-1 leading-tight group-hover:text-blue-300 transition-colors line-clamp-1">{item.title}</h3>
                    <p className="text-xs text-slate-400 line-clamp-2">{item.description}</p>
                  </div>

                  {/* Metadata */}
                  <div className="flex items-center gap-2 mt-4 pt-4 border-t border-white/5 text-[10px] text-slate-500 font-medium uppercase tracking-widest">
                    <Calendar size={12} />
                    {item.updatedAt}
                    {item.type === 'folder' && (
                      <>
                        <span className="mx-1">•</span>
                        <span>{item.items?.length || 0} items</span>
                      </>
                    )}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}

        </div>
      </div>

      <AnimatePresence>
        {isSettingsOpen && <SettingsModal onClose={() => setIsSettingsOpen(false)} />}
        {isAiImportOpen && (
          <AiImportModal 
            onClose={() => setIsAiImportOpen(false)}
            onImport={(data) => {
              handleCreateItem(data as any);
              setIsAiImportOpen(false);
            }}
          />
        )}
        {isNewItemOpen && (
          <NewItemModal 
            onClose={() => setIsNewItemOpen(false)} 
            onCreate={handleCreateItem} 
            initialType={modalInitialType}
          />
        )}
      </AnimatePresence>

    </div>
  );
}
