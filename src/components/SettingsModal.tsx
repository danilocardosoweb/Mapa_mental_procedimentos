import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Users, Shield, Settings, Plus, Search, Check, ChevronRight, Edit2, Trash2, ArrowLeft, Save } from 'lucide-react';
import { cn } from '../lib/utils';

interface SettingsModalProps {
  onClose: () => void;
}

type User = { id: number; name: string; email: string; role: string; status: 'Ativo' | 'Inativo' };
type Role = { id: number; name: string; desc: string; users: number };

export function SettingsModal({ onClose }: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<'users' | 'roles' | 'preferences'>('users');
  const [activeView, setActiveView] = useState<'list' | 'add_user' | 'edit_user' | 'add_role' | 'edit_role'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [users, setUsers] = useState<User[]>([
    { id: 1, name: 'João Silva', email: 'joao.silva@exemplo.com', role: 'Administrador', status: 'Ativo' },
    { id: 2, name: 'Maria Souza', email: 'maria.souza@exemplo.com', role: 'Editor', status: 'Ativo' },
    { id: 3, name: 'Pedro Santos', email: 'pedro.santos@exemplo.com', role: 'Visualizador', status: 'Inativo' },
  ]);

  const [roles, setRoles] = useState<Role[]>([
    { id: 1, name: 'Administrador', desc: 'Acesso total ao sistema, configurações e mapas.', users: 1 },
    { id: 2, name: 'Editor', desc: 'Pode criar e editar mapas e documentos, mas não gerencia usuários.', users: 5 },
    { id: 3, name: 'Visualizador', desc: 'Apenas visualiza mapas e documentos aprovados.', users: 12 },
  ]);

  const [preferences, setPreferences] = useState({
    requireApproval: true,
    emailNotifications: true
  });

  const [editingId, setEditingId] = useState<number | null>(null);
  
  // Form States
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userRole, setUserRole] = useState('Editor');
  const [userStatus, setUserStatus] = useState<'Ativo' | 'Inativo'>('Ativo');

  const [roleName, setRoleName] = useState('');
  const [roleDesc, setRoleDesc] = useState('');

  const resetUserForm = () => {
    setUserName('');
    setUserEmail('');
    setUserRole('Editor');
    setUserStatus('Ativo');
    setEditingId(null);
  };

  const resetRoleForm = () => {
    setRoleName('');
    setRoleDesc('');
    setEditingId(null);
  };

  const handleTabChange = (tab: 'users' | 'roles' | 'preferences') => {
    setActiveTab(tab);
    setActiveView('list');
  };

  const handleSaveUser = () => {
    if (!userName.trim() || !userEmail.trim()) return;

    if (activeView === 'edit_user' && editingId) {
      setUsers(users.map(u => u.id === editingId ? { ...u, name: userName, email: userEmail, role: userRole, status: userStatus } : u));
    } else {
      const newUser: User = { id: Date.now(), name: userName, email: userEmail, role: userRole, status: userStatus };
      setUsers([...users, newUser]);
      // Update role count
      setRoles(roles.map(r => r.name === userRole ? { ...r, users: r.users + 1 } : r));
    }
    setActiveView('list');
    resetUserForm();
  };

  const handleDeleteUser = (id: number, roleName: string) => {
    if (confirm('Tem certeza que deseja remover este usuário?')) {
      setUsers(users.filter(u => u.id !== id));
      setRoles(roles.map(r => r.name === roleName ? { ...r, users: Math.max(0, r.users - 1) } : r));
    }
  };

  const handleEditUser = (u: User) => {
    setUserName(u.name);
    setUserEmail(u.email);
    setUserRole(u.role);
    setUserStatus(u.status);
    setEditingId(u.id);
    setActiveView('edit_user');
  };

  const handleSaveRole = () => {
    if (!roleName.trim() || !roleDesc.trim()) return;

    if (activeView === 'edit_role' && editingId) {
      // Update users who had this role if name changed? Let's keep it simple and just update the role info.
      const oldRole = roles.find(r => r.id === editingId);
      if (oldRole && oldRole.name !== roleName) {
        setUsers(users.map(u => u.role === oldRole.name ? { ...u, role: roleName } : u));
      }
      setRoles(roles.map(r => r.id === editingId ? { ...r, name: roleName, desc: roleDesc } : r));
    } else {
      const newRole: Role = { id: Date.now(), name: roleName, desc: roleDesc, users: 0 };
      setRoles([...roles, newRole]);
    }
    setActiveView('list');
    resetRoleForm();
  };

  const handleDeleteRole = (id: number) => {
    if (confirm('Tem certeza que deseja remover este nível de acesso?')) {
      setRoles(roles.filter(r => r.id !== id));
    }
  };

  const handleEditRole = (r: Role) => {
    setRoleName(r.name);
    setRoleDesc(r.desc);
    setEditingId(r.id);
    setActiveView('edit_role');
  };

  const filteredUsers = users.filter(u => u.name.toLowerCase().includes(searchQuery.toLowerCase()) || u.email.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 sm:p-12">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-[#0f172a]/80 backdrop-blur-md"
      />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-6xl h-[85vh] bg-[#1e293b]/90 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden flex shadow-2xl shadow-blue-900/20"
      >
        {/* Sidebar */}
        <div className="w-64 bg-slate-900/50 border-r border-white/5 p-6 flex flex-col pt-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-white tracking-tight">Ajustes</h2>
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-white/10 transition-colors sm:hidden">
              <X size={20} />
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <button 
              onClick={() => handleTabChange('users')}
              className={cn("flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all", activeTab === 'users' ? "bg-blue-600 font-bold text-white shadow-md shadow-blue-600/20" : "text-slate-400 hover:text-white hover:bg-white/5")}
            >
              <Users size={18} />
              Usuários
            </button>
            <button 
              onClick={() => handleTabChange('roles')}
              className={cn("flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all", activeTab === 'roles' ? "bg-blue-600 font-bold text-white shadow-md shadow-blue-600/20" : "text-slate-400 hover:text-white hover:bg-white/5")}
            >
              <Shield size={18} />
              Níveis de Acesso
            </button>
            <button 
              onClick={() => handleTabChange('preferences')}
              className={cn("flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all", activeTab === 'preferences' ? "bg-blue-600 font-bold text-white shadow-md shadow-blue-600/20" : "text-slate-400 hover:text-white hover:bg-white/5")}
            >
              <Settings size={18} />
              Preferências
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 flex flex-col relative overflow-hidden">
          <div className="absolute top-6 right-8 hidden sm:block z-10">
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-white/10 transition-colors bg-white/5 border border-white/10 backdrop-blur shadow-xl">
              <X size={24} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-10 sm:pt-20 custom-scrollbar relative">
            <AnimatePresence mode="wait">
              {activeTab === 'users' && activeView === 'list' && (
                <motion.div 
                  key="users-list"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="max-w-4xl"
                >
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h3 className="text-2xl font-bold text-white">Gerenciar Usuários</h3>
                      <p className="text-sm text-slate-400 mt-1">Adicione ou remova membros e gerencie seus acessos.</p>
                    </div>
                    <button 
                      onClick={() => { resetUserForm(); setActiveView('add_user'); }}
                      className="h-10 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-emerald-600/20"
                    >
                      <Plus size={18} /> Novo Usuário
                    </button>
                  </div>

                  <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                    <div className="p-4 border-b border-white/5 bg-black/20 flex items-center gap-4">
                      <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input 
                          type="text" 
                          placeholder="Buscar usuário..." 
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all text-white placeholder:text-slate-500"
                        />
                      </div>
                      <div className="text-sm text-slate-400 font-medium ml-auto">
                        {filteredUsers.length} usuário(s)
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm text-slate-300">
                        <thead className="text-xs uppercase bg-black/10 text-slate-500 font-semibold tracking-wider">
                          <tr>
                            <th className="px-6 py-4 border-b border-white/5">Nome</th>
                            <th className="px-6 py-4 border-b border-white/5">Acesso</th>
                            <th className="px-6 py-4 border-b border-white/5">Status</th>
                            <th className="px-6 py-4 border-b border-white/5 text-right">Ações</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredUsers.length === 0 && (
                            <tr>
                              <td colSpan={4} className="px-6 py-8 text-center text-slate-500 border-b border-white/5">
                                Nenhum usuário encontrado.
                              </td>
                            </tr>
                          )}
                          {filteredUsers.map(u => (
                            <tr key={u.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors group">
                              <td className="px-6 py-4">
                                <div className="font-medium text-white">{u.name}</div>
                                <div className="text-xs text-slate-500">{u.email}</div>
                              </td>
                              <td className="px-6 py-4">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
                                  {u.role}
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                <span className={cn(
                                  "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border",
                                  u.status === 'Ativo' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-slate-500/10 text-slate-400 border-slate-500/20"
                                )}>
                                  <span className={cn("w-1.5 h-1.5 rounded-full", u.status === 'Ativo' ? "bg-emerald-400" : "bg-slate-400")} />
                                  {u.status}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-right">
                                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <button onClick={() => handleEditUser(u)} className="p-1.5 text-slate-400 hover:text-white rounded-md hover:bg-white/10 transition-colors" title="Editar Usuário">
                                    <Edit2 size={16} />
                                  </button>
                                  <button onClick={() => handleDeleteUser(u.id, u.role)} className="p-1.5 text-slate-400 hover:text-red-400 rounded-md hover:bg-red-500/10 transition-colors" title="Remover Usuário">
                                    <Trash2 size={16} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'users' && (activeView === 'add_user' || activeView === 'edit_user') && (
                <motion.div 
                  key="users-form"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="max-w-2xl"
                >
                  <div className="flex items-center gap-4 mb-8">
                    <button 
                      onClick={() => setActiveView('list')}
                      className="p-2 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                    >
                      <ArrowLeft size={20} />
                    </button>
                    <div>
                      <h3 className="text-2xl font-bold text-white">
                        {activeView === 'add_user' ? 'Novo Usuário' : 'Editar Usuário'}
                      </h3>
                      <p className="text-sm text-slate-400 mt-1">Preencha os dados do membro da equipe.</p>
                    </div>
                  </div>

                  <div className="space-y-6 bg-white/5 border border-white/10 p-6 rounded-2xl">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-semibold text-slate-300 mb-2">Nome Completo</label>
                        <input 
                          type="text" 
                          value={userName}
                          onChange={(e) => setUserName(e.target.value)}
                          placeholder="Ex: João Silva"
                          className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all placeholder:text-slate-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-300 mb-2">Email</label>
                        <input 
                          type="email" 
                          value={userEmail}
                          onChange={(e) => setUserEmail(e.target.value)}
                          placeholder="Ex: joao@empresa.com"
                          className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all placeholder:text-slate-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-300 mb-2">Nível de Acesso</label>
                        <div className="relative">
                          <select 
                            value={userRole}
                            onChange={(e) => setUserRole(e.target.value)}
                            className="w-full appearance-none bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all"
                          >
                            {roles.map(r => (
                              <option key={r.id} value={r.name} className="bg-slate-800 text-white">{r.name}</option>
                            ))}
                          </select>
                          <ChevronRight size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none rotate-90" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-300 mb-2">Status</label>
                        <div className="relative">
                          <select 
                            value={userStatus}
                            onChange={(e) => setUserStatus(e.target.value as 'Ativo' | 'Inativo')}
                            className="w-full appearance-none bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all"
                          >
                            <option value="Ativo" className="bg-slate-800 text-white">Ativo</option>
                            <option value="Inativo" className="bg-slate-800 text-white">Inativo</option>
                          </select>
                          <ChevronRight size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none rotate-90" />
                        </div>
                      </div>
                    </div>
                    
                    <div className="pt-6 border-t border-white/10 flex items-center justify-end gap-3">
                      <button 
                        onClick={() => setActiveView('list')}
                        className="px-4 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 font-bold text-sm transition-all"
                      >
                        Cancelar
                      </button>
                      <button 
                        onClick={handleSaveUser}
                        disabled={!userName.trim() || !userEmail.trim()}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-bold text-sm rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-blue-500/20 disabled:shadow-none"
                      >
                        <Save size={16} /> Salvar Usuário
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'roles' && activeView === 'list' && (
                <motion.div 
                  key="roles-list"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="max-w-4xl"
                >
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h3 className="text-2xl font-bold text-white">Níveis de Acesso</h3>
                      <p className="text-sm text-slate-400 mt-1">Crie personas e atribua permissões de visualização ou edição.</p>
                    </div>
                    <button 
                      onClick={() => { resetRoleForm(); setActiveView('add_role'); }}
                      className="h-10 px-4 bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-purple-600/20"
                    >
                      <Plus size={18} /> Nova Função
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {roles.map(r => (
                      <div key={r.id} className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-white/20 transition-colors flex flex-col h-full group">
                        <div className="flex items-start justify-between mb-4">
                          <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center">
                            <Shield size={24} className="text-purple-400" />
                          </div>
                          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white/5 text-slate-400 border border-white/10">
                            {r.users} usuários
                          </span>
                        </div>
                        <h4 className="text-lg font-bold text-white mb-2">{r.name}</h4>
                        <p className="text-sm text-slate-400 mb-6 flex-1">{r.desc}</p>
                        <div className="pt-4 border-t border-white/5 flex items-center gap-2 justify-end">
                          <button onClick={() => handleEditRole(r)} className="p-2 text-slate-500 hover:text-white rounded-lg hover:bg-white/10 transition-colors" title="Editar">
                            <Edit2 size={16} />
                          </button>
                          <button onClick={() => handleDeleteRole(r.id)} className="p-2 text-slate-500 hover:text-red-400 rounded-lg hover:bg-red-500/10 transition-colors" title="Excluir">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === 'roles' && (activeView === 'add_role' || activeView === 'edit_role') && (
                <motion.div 
                  key="roles-form"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="max-w-2xl"
                >
                  <div className="flex items-center gap-4 mb-8">
                    <button 
                      onClick={() => setActiveView('list')}
                      className="p-2 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                    >
                      <ArrowLeft size={20} />
                    </button>
                    <div>
                      <h3 className="text-2xl font-bold text-white">
                        {activeView === 'add_role' ? 'Nova Função' : 'Editar Função'}
                      </h3>
                      <p className="text-sm text-slate-400 mt-1">Defina as responsabilidades deste nível de acesso.</p>
                    </div>
                  </div>

                  <div className="space-y-6 bg-white/5 border border-white/10 p-6 rounded-2xl">
                    <div>
                      <label className="block text-sm font-semibold text-slate-300 mb-2">Nome da Função</label>
                      <input 
                        type="text" 
                        value={roleName}
                        onChange={(e) => setRoleName(e.target.value)}
                        placeholder="Ex: Analista de Qualidade"
                        className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-purple-500/50 focus:bg-white/10 transition-all placeholder:text-slate-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-300 mb-2">Descrição</label>
                      <textarea 
                        value={roleDesc}
                        onChange={(e) => setRoleDesc(e.target.value)}
                        placeholder="O que este usuário pode fazer no sistema?"
                        className="w-full h-24 resize-none bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-purple-500/50 focus:bg-white/10 transition-all placeholder:text-slate-500"
                      />
                    </div>
                    
                    <div className="pt-6 border-t border-white/10 flex items-center justify-end gap-3">
                      <button 
                        onClick={() => setActiveView('list')}
                        className="px-4 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 font-bold text-sm transition-all"
                      >
                        Cancelar
                      </button>
                      <button 
                        onClick={handleSaveRole}
                        disabled={!roleName.trim() || !roleDesc.trim()}
                        className="px-4 py-2 bg-purple-600 hover:bg-purple-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-bold text-sm rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-purple-500/20 disabled:shadow-none"
                      >
                        <Save size={16} /> Salvar Função
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'preferences' && (
                <motion.div 
                  key="preferences"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="max-w-4xl"
                >
                  <div className="mb-8">
                    <h3 className="text-2xl font-bold text-white">Preferências do Sistema</h3>
                    <p className="text-sm text-slate-400 mt-1">Configurações globais do Tecno Mapper.</p>
                  </div>

                  <div className="space-y-6">
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-white">Aprovação Obrigatória</h4>
                        <p className="text-sm text-slate-400 mt-1">Exigir aprovação de mapas antes de serem publicados.</p>
                      </div>
                      <div 
                        onClick={() => setPreferences({ ...preferences, requireApproval: !preferences.requireApproval })}
                        className={cn("w-12 h-6 rounded-full flex items-center px-1 cursor-pointer transition-colors", preferences.requireApproval ? "bg-emerald-500" : "bg-slate-600")}
                      >
                        <div className={cn("w-4 h-4 bg-white rounded-full shadow-sm transition-transform", preferences.requireApproval ? "translate-x-6" : "translate-x-0")}></div>
                      </div>
                    </div>

                    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-white">Notificações por Email</h4>
                        <p className="text-sm text-slate-400 mt-1">Avisar autores quando o mapa receber comentários.</p>
                      </div>
                      <div 
                        onClick={() => setPreferences({ ...preferences, emailNotifications: !preferences.emailNotifications })}
                        className={cn("w-12 h-6 rounded-full flex items-center px-1 cursor-pointer transition-colors", preferences.emailNotifications ? "bg-emerald-500" : "bg-slate-600")}
                      >
                        <div className={cn("w-4 h-4 bg-white rounded-full shadow-sm transition-transform", preferences.emailNotifications ? "translate-x-6" : "translate-x-0")}></div>
                      </div>
                    </div>

                    <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-6">
                      <h4 className="font-bold text-red-500">Zona de Perigo</h4>
                      <p className="text-sm text-red-400/80 mt-1 mb-4">Ações destrutivas que afetam todos os usuários da organização.</p>
                      <button 
                        onClick={() => {
                          if (confirm('Atenção: Tem certeza que deseja apagar os dados da organização? Esta ação é irreversível.')) {
                            alert('Organização bloqueada para exclusão (modo de demonstração).');
                          }
                        }}
                        className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold text-sm rounded-xl transition-colors"
                      >
                        Excluir Organização
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

