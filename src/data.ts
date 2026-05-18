import { Node, Edge } from '@xyflow/react';

export const initialNodes: Node[] = [
  // ROOT
  { id: 'root', type: 'mindmap', position: { x: 0, y: 0 }, data: { label: 'Processo de Usinagem', nodeType: 'root', requiredIATF: '4.4', category: 'root' } },
  
  // BRANCHES
  { id: 'inputs', type: 'mindmap', position: { x: 0, y: 0 }, data: { label: 'Entradas', nodeType: 'inputs', category: 'inputs' } },
  { id: 'outputs', type: 'mindmap', position: { x: 0, y: 0 }, data: { label: 'Saídas', nodeType: 'outputs', category: 'outputs' } },
  { id: 'resources', type: 'mindmap', position: { x: 0, y: 0 }, data: { label: 'Recursos / Com o quê?', nodeType: 'resources', category: 'resources', requiredIATF: '7.1.3' } },
  { id: 'people', type: 'mindmap', position: { x: 0, y: 0 }, data: { label: 'Pessoas / Quem?', nodeType: 'people', category: 'people', requiredIATF: '7.2.1' } },
  { id: 'methods', type: 'mindmap', position: { x: 0, y: 0 }, data: { label: 'Métodos / Como?', nodeType: 'methods', category: 'methods', requiredIATF: '8.5' } },
  { id: 'kpis', type: 'mindmap', position: { x: 0, y: 0 }, data: { label: 'Indicadores / Medições', nodeType: 'kpis', category: 'kpis', requiredIATF: '9.1.1' } },

  // INPUTS CHILDREN
  { id: 'in_mat', type: 'mindmap', position: { x: 0, y: 0 }, data: { label: 'Matéria-prima (Fundidos, Barras)', category: 'inputs' } },
  { id: 'in_spec', type: 'mindmap', position: { x: 0, y: 0 }, data: { label: 'Desenhos e Especificações', category: 'inputs', requiredIATF: '8.2.3' } },
  { id: 'in_prog', type: 'mindmap', position: { x: 0, y: 0 }, data: { label: 'Programa CNC', category: 'inputs' } },

  // OUTPUTS CHILDREN
  { id: 'out_part', type: 'mindmap', position: { x: 0, y: 0 }, data: { label: 'Peça Usinada Conforme', category: 'outputs', requiredIATF: '8.6' } },
  { id: 'out_scrap', type: 'mindmap', position: { x: 0, y: 0 }, data: { label: 'Refugo / Sucata / Cavaco', category: 'outputs', requiredIATF: '8.7' } },

  // RESOURCES CHILDREN
  { id: 'res_cnc', type: 'mindmap', position: { x: 0, y: 0 }, data: { label: 'Centros de Usinagem / Tornos', category: 'resources', requiredIATF: '8.5.1.5' } },
  { id: 'res_tools', type: 'mindmap', position: { x: 0, y: 0 }, data: { label: 'Ferramentas de Corte & Dispositivos', category: 'resources', requiredIATF: '8.5.1.6' } },
  { id: 'res_gages', type: 'mindmap', position: { x: 0, y: 0 }, data: { label: 'Instrumentos de Medição (Calibrados)', category: 'resources', requiredIATF: '7.1.5' } },

  // PEOPLE CHILDREN
  { id: 'peo_op', type: 'mindmap', position: { x: 0, y: 0 }, data: { label: 'Operador de Máquina (Capacitado)', category: 'people', requiredIATF: '7.2' } },
  { id: 'peo_insp', type: 'mindmap', position: { x: 0, y: 0 }, data: { label: 'Inspetor da Qualidade / Setup', category: 'people' } },

  // METHODS CHILDREN
  { id: 'met_pfmea', type: 'mindmap', position: { x: 0, y: 0 }, data: { label: 'FMEA de Processo (PFMEA)', category: 'methods', requiredIATF: '8.3.5.2' } },
  { id: 'met_cp', type: 'mindmap', position: { x: 0, y: 0 }, data: { label: 'Plano de Controle', category: 'methods', requiredIATF: '8.5.1.1' } },
  { id: 'met_swi', type: 'mindmap', position: { x: 0, y: 0 }, data: { label: 'Instrução de Trabalho Padronizada', category: 'methods', requiredIATF: '8.5.1.2' } },
  { id: 'met_setup', type: 'mindmap', position: { x: 0, y: 0 }, data: { label: 'Verificação de Setup', category: 'methods', requiredIATF: '8.5.1.3' } },

  // KPIS CHILDREN
  { id: 'kpi_oee', type: 'mindmap', position: { x: 0, y: 0 }, data: { label: 'OEE (Eficiência Global)', category: 'kpis', requiredIATF: '8.5.1.5' } },
  { id: 'kpi_scrap', type: 'mindmap', position: { x: 0, y: 0 }, data: { label: 'Índice de Refugo (%)', category: 'kpis', requiredIATF: '9.1.1.1' } },
  { id: 'kpi_cpk', type: 'mindmap', position: { x: 0, y: 0 }, data: { label: 'Capabilidade do Processo (Cp/Cpk)', category: 'kpis', requiredIATF: '9.1.1.2' } },
];

export const initialEdges: Edge[] = [
  { id: 'e-root-inputs', source: 'root', target: 'inputs', animated: true, type: 'smoothstep', style: { stroke: '#60a5fa', strokeWidth: 2 } },
  { id: 'e-root-outputs', source: 'root', target: 'outputs', animated: true, type: 'smoothstep', style: { stroke: '#60a5fa', strokeWidth: 2 } },
  { id: 'e-root-resources', source: 'root', target: 'resources', animated: true, type: 'smoothstep', style: { stroke: '#60a5fa', strokeWidth: 2 } },
  { id: 'e-root-people', source: 'root', target: 'people', animated: true, type: 'smoothstep', style: { stroke: '#60a5fa', strokeWidth: 2 } },
  { id: 'e-root-methods', source: 'root', target: 'methods', animated: true, type: 'smoothstep', style: { stroke: '#60a5fa', strokeWidth: 2 } },
  { id: 'e-root-kpis', source: 'root', target: 'kpis', animated: true, type: 'smoothstep', style: { stroke: '#60a5fa', strokeWidth: 2 } },

  { id: 'e-in-mat', source: 'inputs', target: 'in_mat', style: { stroke: '#334155', strokeWidth: 1.5, strokeDasharray: 4 } },
  { id: 'e-in-spec', source: 'inputs', target: 'in_spec', style: { stroke: '#334155', strokeWidth: 1.5, strokeDasharray: 4 } },
  { id: 'e-in-prog', source: 'inputs', target: 'in_prog', style: { stroke: '#334155', strokeWidth: 1.5, strokeDasharray: 4 } },

  { id: 'e-out-part', source: 'outputs', target: 'out_part', style: { stroke: '#334155', strokeWidth: 1.5, strokeDasharray: 4 } },
  { id: 'e-out-scrap', source: 'outputs', target: 'out_scrap', style: { stroke: '#334155', strokeWidth: 1.5, strokeDasharray: 4 } },

  { id: 'e-res-cnc', source: 'resources', target: 'res_cnc', style: { stroke: '#334155', strokeWidth: 1.5, strokeDasharray: 4 } },
  { id: 'e-res-tools', source: 'resources', target: 'res_tools', style: { stroke: '#334155', strokeWidth: 1.5, strokeDasharray: 4 } },
  { id: 'e-res-gages', source: 'resources', target: 'res_gages', style: { stroke: '#334155', strokeWidth: 1.5, strokeDasharray: 4 } },

  { id: 'e-peo-op', source: 'people', target: 'peo_op', style: { stroke: '#334155', strokeWidth: 1.5, strokeDasharray: 4 } },
  { id: 'e-peo-insp', source: 'people', target: 'peo_insp', style: { stroke: '#334155', strokeWidth: 1.5, strokeDasharray: 4 } },

  { id: 'e-met-pfmea', source: 'methods', target: 'met_pfmea', style: { stroke: '#334155', strokeWidth: 1.5, strokeDasharray: 4 } },
  { id: 'e-met-cp', source: 'methods', target: 'met_cp', style: { stroke: '#334155', strokeWidth: 1.5, strokeDasharray: 4 } },
  { id: 'e-met-swi', source: 'methods', target: 'met_swi', style: { stroke: '#334155', strokeWidth: 1.5, strokeDasharray: 4 } },
  { id: 'e-met-setup', source: 'methods', target: 'met_setup', style: { stroke: '#334155', strokeWidth: 1.5, strokeDasharray: 4 } },

  { id: 'e-kpi-oee', source: 'kpis', target: 'kpi_oee', style: { stroke: '#334155', strokeWidth: 1.5, strokeDasharray: 4 } },
  { id: 'e-kpi-scrap', source: 'kpis', target: 'kpi_scrap', style: { stroke: '#334155', strokeWidth: 1.5, strokeDasharray: 4 } },
  { id: 'e-kpi-cpk', source: 'kpis', target: 'kpi_cpk', style: { stroke: '#334155', strokeWidth: 1.5, strokeDasharray: 4 } },
];
