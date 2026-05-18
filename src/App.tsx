import { useCallback, useMemo, useState, useEffect } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  ReactFlowProvider,
  Panel,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { initialNodes, initialEdges } from './data';
import { getLayoutedElements } from './lib/layout';
import { MindMapNode } from './components/MindMapNode';
import { Settings2, Download, Plus, Play, ChevronRight, ChevronLeft, Square, Target, ArrowLeft } from 'lucide-react';
import { NodeModal, NodeDetails } from './components/NodeModal';
import { AddNodeModal } from './components/AddNodeModal';
import { Node } from '@xyflow/react';
import confetti from 'canvas-confetti';
import { Dashboard } from './components/Dashboard';
import { MarkdownView } from './components/MarkdownView';
import { Sector3DView } from './components/Sector3DView';

const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
  initialNodes,
  initialEdges,
  'LR'
);

function Flow({ mapId, mapTitle, onBack }: { mapId: string, mapTitle: string, onBack: () => void }) {
  const { setCenter, fitView, getNodes, getEdges } = useReactFlow();
  
  const [nodes, setNodes, onNodesChange] = useNodesState(layoutedNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(layoutedEdges);
  const [selectedNodeData, setSelectedNodeData] = useState<any | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  
  // Presentation State
  const [isPresenting, setIsPresenting] = useState(false);
  const [presentationPath, setPresentationPath] = useState<string[]>([]);
  const [presentationIndex, setPresentationIndex] = useState(0);
  
  const [hoveredNode, setHoveredNode] = useState<any | null>(null);
  const [hoverPosition, setHoverPosition] = useState<{ x: number, y: number } | null>(null);

  const [nodeDetailsMap, setNodeDetailsMap] = useState<Record<string, NodeDetails>>({});

  const nodeTypes = useMemo(() => ({ mindmap: MindMapNode }), []);

  const onConnect = useCallback(
    (params: Edge | Connection) => setEdges((eds) => addEdge({ ...params, animated: true, type: 'smoothstep', style: { stroke: '#fbbf24', strokeWidth: 2 } } as any, eds)),
    [setEdges]
  );

  const onNodeClick = useCallback((_: import('react').MouseEvent, node: any) => {
    if (isPresenting) return;
    setSelectedNodeId(node.id);
    setSelectedNodeData(node.data);
  }, [isPresenting]);

  const onNodeMouseEnter = useCallback((event: import('react').MouseEvent, node: any) => {
    if (isPresenting) {
      setHoveredNode(node);
      setHoverPosition({ x: event.clientX, y: event.clientY });
    }
  }, [isPresenting]);

  const onNodeMouseMove = useCallback((event: import('react').MouseEvent) => {
    if (hoveredNode && isPresenting) {
      setHoverPosition({ x: event.clientX, y: event.clientY });
    }
  }, [hoveredNode, isPresenting]);

  const onNodeMouseLeave = useCallback(() => {
    setHoveredNode(null);
    setHoverPosition(null);
  }, []);

  const closeModal = useCallback(() => {
    setSelectedNodeId(null);
    setSelectedNodeData(null);
  }, []);

  const handleUpdateDetails = useCallback((id: string, newDetails: NodeDetails) => {
    setNodeDetailsMap((prev) => ({ ...prev, [id]: newDetails }));
  }, []);

  const handleAddNodeSafe = useCallback((data: { label: string; category: string; requiredIATF: string; parentId: string }) => {
    const newNodeId = `node-${Date.now()}`;
    const newNode: Node = {
      id: newNodeId,
      type: 'mindmap',
      position: { x: 0, y: 0 },
      data: {
        label: data.label,
        nodeType: data.category,
        category: data.category,
        requiredIATF: data.requiredIATF,
      },
    };

    const newEdge: Edge = {
      id: `e-${data.parentId}-${newNodeId}`,
      source: data.parentId,
      target: newNodeId,
      animated: true,
      type: 'smoothstep',
      style: { stroke: '#334155', strokeWidth: 1.5, strokeDasharray: 4 },
    };

    const nextNodes = [...nodes, newNode];
    const nextEdges = [...edges, newEdge];
    
    const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(nextNodes, nextEdges, 'LR');
    
    setNodes(layoutedNodes);
    setEdges(layoutedEdges);
  }, [nodes, edges, setNodes, setEdges]);
  
  const getCurrentNodeDetails = (): NodeDetails => {
    if (!selectedNodeId) return { description: '', images: [], tasks: [] };
    return nodeDetailsMap[selectedNodeId] || { description: '', images: [], tasks: [] };
  };

  // --- Presentation Logic ---
  
  const startPresentation = () => {
    const currentNodes = getNodes();
    const currentEdges = getEdges();
    
    // Build DFS path for presentation to show category then all its children
    const root = currentNodes.find(n => n.id === 'root');
    if (!root) return;

    const path: string[] = [];
    const visited = new Set<string>();

    const traverse = (nodeId: string) => {
      if (visited.has(nodeId)) return;
      visited.add(nodeId);
      path.push(nodeId);

      const children = currentEdges.filter(e => e.source === nodeId).map(e => e.target);
      for (const child of children) {
        traverse(child);
      }
    };

    traverse(root.id);
    
    // Add any unconnected nodes just in case
    currentNodes.forEach(n => {
      if (!visited.has(n.id)) path.push(n.id);
    });

    setPresentationPath(path);
    setPresentationIndex(0);
    setIsPresenting(true);
    closeModal();
  };

  const stopPresentation = () => {
    setIsPresenting(false);
    fitView({ duration: 800, padding: 0.2 });
    
    // trigger confetti if they reached the end
    if (presentationIndex === presentationPath.length - 1 && presentationPath.length > 0) {
      confetti({
        particleCount: 150,
        spread: 90,
        origin: { y: 0.6 },
        colors: ['#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'],
        disableForReducedMotion: true
      });
    }
  };

  const nextSlide = () => {
    if (presentationIndex < presentationPath.length - 1) {
      setPresentationIndex(prev => prev + 1);
    } else {
      stopPresentation();
    }
  };

  const prevSlide = () => {
    if (presentationIndex > 0) {
      setPresentationIndex(prev => prev - 1);
    }
  };

  // Update nodes visually when presentation state changes
  useEffect(() => {
    setNodes(nds => 
      nds.map(node => {
        const isFocus = isPresenting && node.id === presentationPath[presentationIndex];
        const isMuted = isPresenting && !isFocus;
        
        return {
          ...node,
          data: {
            ...node.data,
            isFocus,
            isMuted
          }
        };
      })
    );
    
    // Re-center camera
    if (isPresenting && presentationPath[presentationIndex]) {
      const activeNode = getNodes().find(n => n.id === presentationPath[presentationIndex]);
      if (activeNode) {
        // Assume approximate widths
        setCenter(activeNode.position.x + 100, activeNode.position.y + 40, { zoom: 1.4, duration: 800 });
      }
    }
  }, [isPresenting, presentationIndex, presentationPath, setNodes, setCenter, getNodes]);

  return (
    <div className="w-full h-screen bg-[#0f172a] text-slate-100 flex font-sans overflow-hidden relative">
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-indigo-600/20 rounded-full blur-[140px] pointer-events-none z-0"></div>

      <div className="flex-1 h-full relative z-10 w-full flex flex-col">
        {/* Map Header when not presenting */}
        {!isPresenting && (
          <div className="h-16 flex items-center px-6 bg-white/[0.02] backdrop-blur-xl border-b border-white/5 shrink-0 justify-between z-20">
            <div className="flex items-center gap-4">
              <button 
                onClick={onBack}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
                title="Voltar ao Dashboard"
              >
                <ArrowLeft size={18} />
              </button>
              <div className="h-6 w-px bg-white/10"></div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-white m-0 leading-tight">
                  {mapTitle}
                </h1>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold m-0">
                  Visualização do Processo
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 pointer-events-auto">
              <button 
                onClick={startPresentation}
                className="bg-emerald-500/20 px-4 py-2 rounded-xl shadow-sm border border-emerald-500/30 text-sm font-medium text-emerald-400 hover:bg-emerald-500/30 flex items-center gap-2 transition-colors"
              >
                <Play size={16} /> Apresentar
              </button>
              <button 
                onClick={() => setIsAddModalOpen(true)}
                className="bg-white/5 px-4 py-2 rounded-xl shadow-sm border border-white/10 text-sm font-medium text-slate-300 hover:bg-white/10 flex items-center gap-2 transition-colors"
              >
                <Plus size={16} /> Adicionar
              </button>
              <button className="bg-blue-600 px-4 py-2 rounded-xl shadow-sm border border-blue-500 text-sm font-medium text-white hover:bg-blue-500 flex items-center gap-2 transition-colors">
                <Download size={16} /> Exportar
              </button>
            </div>
          </div>
        )}

        <div className="flex-1 relative">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            nodeTypes={nodeTypes}
            onNodeClick={onNodeClick}
            onNodeMouseEnter={onNodeMouseEnter}
            onNodeMouseMove={onNodeMouseMove}
            onNodeMouseLeave={onNodeMouseLeave}
            fitView
            minZoom={0.1}
            maxZoom={2}
            proOptions={{ hideAttribution: true }}
            nodesDraggable={!isPresenting}
            nodesConnectable={!isPresenting}
            elementsSelectable={!isPresenting}
            panOnDrag={!isPresenting}
            zoomOnScroll={!isPresenting}
            zoomOnDoubleClick={!isPresenting}
          >
            <Background color="#1e293b" gap={24} size={2} />
            
            {/* Hide controls during presentation */}
            {!isPresenting && (
              <>
                <Controls className="!bg-white/5 !border-white/10 !backdrop-blur-xl !shadow-sm !rounded-xl overflow-hidden [&>button]:!border-b [&>button]:!border-white/5 [&>button]:!bg-transparent [&>button]:!text-slate-300 [&>button:hover]:!bg-white/10 [&>button:hover]:!text-white" />
                <MiniMap 
                  className="!bg-[#0f172a]/90 !border-white/10 !backdrop-blur-xl !shadow-sm !rounded-xl"
                  maskColor="rgba(15, 23, 42, 0.7)"
                  nodeColor={(n: any) => {
                    if (n.data?.category === 'root') return '#4f46e5';
                    if (n.data?.category === 'inputs') return '#fb923c';
                    if (n.data?.category === 'outputs') return '#34d399';
                    if (n.data?.category === 'resources') return '#fbbf24';
                    if (n.data?.category === 'people') return '#818cf8';
                    if (n.data?.category === 'methods') return '#fb7185';
                    if (n.data?.category === 'kpis') return '#a78bfa';
                    return '#475569';
                  }}
                />
              </>
            )}

            {/* Presentation Toolbar Overlay */}
            {isPresenting && (
              <Panel position="bottom-center" className="mb-6 pointer-events-auto z-50 flex justify-center w-full">
                <div className="bg-black/60 backdrop-blur-2xl border border-white/20 rounded-full px-6 py-3 flex items-center gap-6 shadow-2xl">
                  <div className="flex items-center gap-2">
                    <Target size={18} className="text-blue-400 shadow-blue-500 drop-shadow-lg" />
                    <span className="text-sm font-bold text-slate-200 uppercase tracking-widest mr-4">
                      Etapa {presentationIndex + 1} de {presentationPath.length}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2 border-l border-white/10 pl-6">
                    <button 
                      onClick={prevSlide}
                      disabled={presentationIndex === 0}
                      className="p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-full disabled:opacity-30 disabled:hover:bg-transparent transition-all"
                    >
                      <ChevronLeft size={24} />
                    </button>
                    <button 
                      onClick={nextSlide}
                      className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-full transition-all flex items-center gap-2 shadow-lg shadow-blue-500/20"
                    >
                      {presentationIndex === presentationPath.length - 1 ? 'Concluir' : 'Próximo'}
                      {presentationIndex !== presentationPath.length - 1 && <ChevronRight size={18} />}
                    </button>
                  </div>
                  
                  <div className="border-l border-white/10 pl-6 ml-2">
                    <button 
                      onClick={stopPresentation}
                      className="p-2 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-full transition-all"
                      title="Encerrar"
                    >
                      <Square size={20} className="fill-current" />
                    </button>
                  </div>
                </div>
              </Panel>
            )}

          </ReactFlow>
        </div>
      </div>

      {/* Tooltip for Presentation Hover */}
      {isPresenting && hoveredNode && hoverPosition && (
        <div 
          className="fixed z-50 pointer-events-none transform -translate-x-1/2 -translate-y-[calc(100%+20px)] w-72 bg-black/50 backdrop-blur-3xl border border-white/20 rounded-2xl shadow-2xl p-5"
          style={{ left: hoverPosition.x, top: hoverPosition.y }}
        >
          <div className="flex items-start gap-3 mb-3">
            <div className="p-2 bg-blue-500/20 text-blue-400 rounded-lg shrink-0">
              <Target size={20} />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm leading-tight">{hoveredNode.data.label}</h3>
              <p className="text-[10px] text-blue-400 uppercase tracking-widest font-semibold mt-0.5">{hoveredNode.data.category}</p>
            </div>
          </div>
          
          <div className="text-xs text-slate-300 line-clamp-3">
            {nodeDetailsMap[hoveredNode.id]?.description || 'Nenhuma descrição detalhada disponível para este node.'}
          </div>

          {(nodeDetailsMap[hoveredNode.id]?.tasks?.length || 0) > 0 && (
            <div className="mt-3 pt-3 border-t border-white/10">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Ações Registradas</span>
              <div className="space-y-1.5">
                {nodeDetailsMap[hoveredNode.id]?.tasks.slice(0, 2).map((t: any) => (
                  <div key={t.id} className="flex items-center gap-2 text-[11px] text-slate-300">
                    <div className={`w-1.5 h-1.5 rounded-full ${t.completed ? 'bg-emerald-400' : 'bg-blue-400'}`} />
                    <span className="truncate">{t.text}</span>
                  </div>
                ))}
                {(nodeDetailsMap[hoveredNode.id]?.tasks?.length || 0) > 2 && (
                  <div className="text-[10px] text-blue-400 font-medium pl-3.5">+ {(nodeDetailsMap[hoveredNode.id]?.tasks?.length || 0) - 2} outras...</div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      <NodeModal
        isOpen={!!selectedNodeId && !isPresenting}
        onClose={closeModal}
        nodeData={selectedNodeData}
        nodeId={selectedNodeId || ''}
        details={getCurrentNodeDetails()}
        onUpdateDetails={handleUpdateDetails}
      />

      <AddNodeModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddNodeSafe}
        nodes={nodes}
        selectedNodeId={selectedNodeId}
      />
    </div>
  );
}

export default function App() {
  const [currentMap, setCurrentMap] = useState<{ id: string; title: string } | null>(null);
  const [currentMarkdown, setCurrentMarkdown] = useState<{ id: string; title: string; content: string } | null>(null);
  const [currentSector3D, setCurrentSector3D] = useState<{ id: string; title: string } | null>(null);

  const handleUpdateMarkdown = (id: string, newContent: string) => {
    // In a real app, this would update the global state or dashboard items.
    // For now we just update it locally to test the component behavior.
    if (currentMarkdown && currentMarkdown.id === id) {
      setCurrentMarkdown({ ...currentMarkdown, content: newContent });
    }
  };

  if (currentSector3D) {
    return (
      <Sector3DView 
        id={currentSector3D.id}
        title={currentSector3D.title}
        onClose={() => setCurrentSector3D(null)}
      />
    );
  }

  if (currentMarkdown) {
    return (
      <MarkdownView
        title={currentMarkdown.title}
        initialContent={currentMarkdown.content}
        onBack={() => setCurrentMarkdown(null)}
        onSave={(newContent) => handleUpdateMarkdown(currentMarkdown.id, newContent)}
      />
    );
  }

  if (currentMap) {
    return (
      <ReactFlowProvider>
        <Flow 
          mapId={currentMap.id} 
          mapTitle={currentMap.title} 
          onBack={() => setCurrentMap(null)} 
        />
      </ReactFlowProvider>
    );
  }

  return (
    <Dashboard 
      onOpenMap={(id, title) => setCurrentMap({ id, title })} 
      onOpenMarkdown={(id, title, content) => setCurrentMarkdown({ id, title, content })}
      onOpenSector3D={(id, title) => setCurrentSector3D({ id, title })}
    />
  );
}

