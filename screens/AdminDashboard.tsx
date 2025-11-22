
import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { Card, Header, Button, Input, Badge, Select } from '../components/UI';
import { Users, UserPlus, Trash2, Activity, UserCog, Search, Settings, Shield, Pencil, Music2 } from 'lucide-react';
import { MockService } from '../services/mockData';

export const AdminDashboard = ({ user }: { user: User }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'add_student' | 'add_teacher'>('overview');
  const [newUser, setNewUser] = useState({ name: '', id: '', password: '', role: UserRole.STUDENT, instrument: '' });
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');
  const [stats, setStats] = useState({ students: 0, teachers: 0 });
  
  const [searchQuery, setSearchQuery] = useState('');
  const [students, setStudents] = useState<User[]>([]);

  const instrumentOptions = [
    { value: 'Drums', label: 'Drums' },
    { value: 'Guitar', label: 'Guitar' },
    { value: 'Piano', label: 'Piano' },
    { value: 'Keyboard', label: 'Keyboard' },
  ];

  useEffect(() => {
    updateStats();
    // Load students for the directory
    setStudents(MockService.getUsersByRole(UserRole.STUDENT));
  }, []);

  const updateStats = () => {
    const data = MockService.getStats();
    setStats({ students: data.studentCount, teachers: data.teacherCount });
  };

  const handleCreateUser = () => {
    if (!newUser.name || !newUser.id) {
      setFeedback('Please fill name and ID fields');
      return;
    }
    
    if (!editingUserId && !newUser.password) {
      setFeedback('Please set an initial password for the new user');
      return;
    }

    if (newUser.role === UserRole.STUDENT && !newUser.instrument) {
      setFeedback('Please select an instrument for the student');
      return;
    }
    
    if (editingUserId) {
        // Update existing user
        const existingUser = students.find(s => s.id === editingUserId);
        const updatedUser: User = {
            id: editingUserId,
            name: newUser.name,
            username: newUser.id,
            role: newUser.role,
            avatar: existingUser?.avatar || `https://picsum.photos/seed/${Date.now()}/200/200`,
            stats: existingUser?.stats,
            instrument: newUser.role === UserRole.STUDENT ? newUser.instrument : undefined,
            // Only update password if a new one is entered
            ...(newUser.password ? { password: newUser.password } : {})
        };

        MockService.updateUser(updatedUser);
        setFeedback(`Successfully updated ${newUser.role} account!`);
        
        if (newUser.role === UserRole.STUDENT) {
            // Refresh local state - fetch fresh to ensure we have latest data
            setStudents(prev => prev.map(s => s.id === editingUserId ? { ...s, ...updatedUser } : s));
        }
    } else {
        // Create new user
        const createdUser: User = {
            id: Date.now().toString(),
            name: newUser.name,
            username: newUser.id,
            role: newUser.role,
            password: newUser.password,
            instrument: newUser.role === UserRole.STUDENT ? newUser.instrument : undefined,
            avatar: `https://picsum.photos/seed/${Date.now()}/200/200`
        };

        MockService.addUser(createdUser);
        setFeedback(`Successfully created ${newUser.role} account!`);
        
        if (createdUser.role === UserRole.STUDENT) {
            setStudents(prev => [...prev, createdUser]);
        }
    }
    
    setNewUser({ name: '', id: '', password: '', role: newUser.role, instrument: '' });
    setEditingUserId(null);
    updateStats(); 
    
    setTimeout(() => setFeedback(''), 3000);
  };

  const handleEditClick = (student: User) => {
    setNewUser({ 
      name: student.name, 
      id: student.username, 
      password: '', 
      role: student.role,
      instrument: student.instrument || ''
    });
    setEditingUserId(student.id);
    setActiveTab('add_student');
  };

  const handleDeleteClick = (id: string) => {
    if (window.confirm('Are you sure you want to delete this student? This action cannot be undone.')) {
        MockService.deleteUser(id);
        setStudents(prev => prev.filter(s => s.id !== id));
        updateStats();
    }
  };

  const filteredStudents = students.filter(student => 
    student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderOverview = () => (
    <div className="space-y-8 animate-fade-in">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-slate-800 text-white border-none relative overflow-hidden">
           <div className="absolute right-2 top-2 opacity-10"><Users size={64}/></div>
           <p className="text-slate-400 text-xs uppercase font-bold tracking-wider mb-1">Total Students</p>
           <h3 className="text-4xl font-bold">{stats.students}</h3>
           <div className="mt-4 text-xs text-green-400 flex items-center font-medium">
             <Activity size={14} className="mr-1" /> Active learners
           </div>
        </Card>
        
        <Card className="bg-white relative overflow-hidden group hover:shadow-lg transition-all">
           <div className="absolute right-2 top-2 text-blue-100 group-hover:text-blue-50 transition-colors"><UserCog size={64}/></div>
           <p className="text-slate-500 text-xs uppercase font-bold tracking-wider mb-1">Teachers</p>
           <h3 className="text-4xl font-bold text-slate-800">{stats.teachers}</h3>
           <div className="mt-4 text-xs text-slate-400 font-medium">Active Staff</div>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-none relative overflow-hidden">
           <p className="text-blue-100 text-xs uppercase font-bold tracking-wider mb-1">Attendance</p>
           <h3 className="text-4xl font-bold">94%</h3>
           <div className="mt-4 text-xs text-white/80 font-medium">Daily Average</div>
        </Card>

        <Card className="bg-white group hover:shadow-lg transition-all cursor-pointer border-2 border-dashed border-slate-200 hover:border-blue-300 flex flex-col items-center justify-center text-center" onClick={() => { setNewUser({name: '', id: '', password: '', role: UserRole.STUDENT, instrument: ''}); setEditingUserId(null); setActiveTab('add_student'); }}>
           <div className="bg-blue-50 text-blue-500 p-3 rounded-full mb-2 group-hover:scale-110 transition-transform">
             <UserPlus size={24} />
           </div>
           <span className="font-bold text-slate-700 text-sm">Quick Add Student</span>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Actions Panel */}
        <div className="lg:col-span-2 space-y-8">
            <div className="flex justify-between items-center">
                <h3 className="font-bold text-slate-800 text-xl">User Management</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button 
                    onClick={() => { setNewUser({name: '', id: '', password: '', role: UserRole.STUDENT, instrument: ''}); setEditingUserId(null); setActiveTab('add_student'); }}
                    className="flex items-center justify-between p-6 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-blue-200 transition-all group text-left"
                >
                    <div>
                        <h4 className="font-bold text-slate-800 group-hover:text-blue-600">Register Student</h4>
                        <p className="text-xs text-slate-500 mt-1">Create ID for new admission</p>
                    </div>
                    <div className="bg-blue-50 text-blue-600 p-3 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
                        <UserPlus size={20} />
                    </div>
                </button>

                <button 
                    onClick={() => { setNewUser({name: '', id: '', password: '', role: UserRole.TEACHER, instrument: ''}); setEditingUserId(null); setActiveTab('add_teacher'); }}
                    className="flex items-center justify-between p-6 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-purple-200 transition-all group text-left"
                >
                    <div>
                        <h4 className="font-bold text-slate-800 group-hover:text-purple-600">Register Teacher</h4>
                        <p className="text-xs text-slate-500 mt-1">Onboard new faculty member</p>
                    </div>
                    <div className="bg-purple-50 text-purple-600 p-3 rounded-xl group-hover:bg-purple-600 group-hover:text-white transition-colors">
                        <UserCog size={20} />
                    </div>
                </button>
            </div>

            <Card>
                <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                        <Activity size={18} className="text-blue-500" /> 
                        System Activity Log
                    </h3>
                    <Button variant="ghost" className="text-xs h-8">View All</Button>
                </div>
                <div className="space-y-6 relative before:absolute before:left-[19px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-100">
                    {[
                        { type: 'new_user', text: 'New student registered: IVA-S092', time: '10 mins ago', color: 'bg-green-500' },
                        { type: 'attendance', text: 'Attendance batch uploaded by Prof. Harmony', time: '1 hour ago', color: 'bg-blue-500' },
                        { type: 'alert', text: 'System backup completed successfully', time: '2 hours ago', color: 'bg-slate-400' },
                    ].map((log, i) => (
                        <div key={i} className="flex items-start relative pl-10">
                            <div className={`absolute left-[14px] top-1.5 w-3 h-3 rounded-full ${log.color} ring-4 ring-white`}></div>
                            <div>
                                <p className="text-sm font-semibold text-slate-700">{log.text}</p>
                                <p className="text-xs text-slate-400 mt-0.5">{log.time}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </Card>
        </div>

        {/* Quick Tools Sidebar */}
        <div className="space-y-6">
            <Card className="bg-slate-50 border-dashed border-2 border-slate-200">
                <h4 className="font-bold text-slate-700 mb-4 text-sm uppercase tracking-wider">Admin Tools</h4>
                <div className="space-y-2">
                    <button className="w-full text-left px-4 py-3 rounded-xl hover:bg-white hover:shadow-sm transition-all text-sm font-medium text-slate-600 flex items-center">
                        <Settings size={16} className="mr-3 text-slate-400" /> Global Settings
                    </button>
                    <button className="w-full text-left px-4 py-3 rounded-xl hover:bg-white hover:shadow-sm transition-all text-sm font-medium text-slate-600 flex items-center">
                        <Shield size={16} className="mr-3 text-slate-400" /> Permissions
                    </button>
                    <button className="w-full text-left px-4 py-3 rounded-xl hover:bg-white hover:shadow-sm transition-all text-sm font-medium text-red-500 hover:text-red-600 flex items-center">
                        <Trash2 size={16} className="mr-3" /> Delete Records
                    </button>
                </div>
            </Card>
        </div>
      </div>

      {/* Student Directory Section */}
      <div className="space-y-4 pt-4 border-t border-slate-200/60">
        <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-xl">Student Directory</h3>
            <Badge color="blue">{filteredStudents.length} Records</Badge>
        </div>
        
        {filteredStudents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredStudents.map((student) => (
                    <Card key={student.id} className="flex items-center gap-4 hover:shadow-md transition-all group">
                        <div className="relative">
                            <img 
                                src={student.avatar} 
                                alt={student.name} 
                                className="w-12 h-12 rounded-full object-cover border border-slate-100"
                            />
                        </div>
                        <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-slate-800 text-sm truncate">{student.name}</h4>
                            <p className="text-xs text-slate-500 font-mono truncate">{student.username}</p>
                            {student.instrument && (
                              <span className="inline-block mt-1 text-[10px] font-bold text-blue-500 bg-blue-50 px-2 py-0.5 rounded-md">{student.instrument}</span>
                            )}
                        </div>
                        <div className="flex gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button 
                                variant="ghost" 
                                className="!p-2 text-blue-500 hover:bg-blue-50" 
                                onClick={() => handleEditClick(student)}
                                title="Edit Student"
                            >
                                <Pencil size={16} />
                            </Button>
                            <Button 
                                variant="ghost" 
                                className="!p-2 text-red-500 hover:bg-red-50" 
                                onClick={() => handleDeleteClick(student.id)}
                                title="Delete Student"
                            >
                                <Trash2 size={16} />
                            </Button>
                        </div>
                    </Card>
                ))}
            </div>
        ) : (
            <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-200">
                <div className="bg-slate-50 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 text-slate-400">
                    <Search size={24} />
                </div>
                <h3 className="text-slate-800 font-medium">No students found</h3>
                <p className="text-slate-400 text-sm">Try adjusting your search query</p>
            </div>
        )}
      </div>
    </div>
  );

  const renderAddUser = (role: UserRole) => (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <Button variant="ghost" className="mb-6 pl-0 hover:bg-transparent" onClick={() => setActiveTab('overview')}>← Back to Overview</Button>
      
      <Card className="p-8">
        <div className="flex items-center gap-4 mb-8 border-b border-slate-100 pb-6">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg ${role === UserRole.STUDENT ? 'bg-blue-600 text-white shadow-blue-200' : 'bg-purple-600 text-white shadow-purple-200'}`}>
                {role === UserRole.STUDENT ? <UserPlus size={32} /> : <UserCog size={32} />}
            </div>
            <div>
                <h2 className="text-2xl font-bold text-slate-800">
                    {editingUserId ? `Edit ${role === UserRole.STUDENT ? 'Student' : 'Teacher'}` : `Register New ${role === UserRole.STUDENT ? 'Student' : 'Teacher'}`}
                </h2>
                <p className="text-slate-500">{editingUserId ? 'Update account details below.' : 'Enter details to generate a unique ID card number.'}</p>
            </div>
        </div>

        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                    <Input 
                        label="Full Name" 
                        value={newUser.name} 
                        onChange={(e) => setNewUser({...newUser, name: e.target.value, role: role})}
                        placeholder="e.g. John Smith"
                    />
                </div>
                <Input 
                    label="Generated ID Number" 
                    value={newUser.id} 
                    onChange={(e) => setNewUser({...newUser, id: e.target.value})}
                    placeholder={role === UserRole.STUDENT ? "IVA-S..." : "IVA-T..."}
                />
                <Input 
                    label={editingUserId ? "New Password (Optional)" : "Initial Password"} 
                    type="password"
                    value={newUser.password} 
                    onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                    placeholder={editingUserId ? "Leave blank to keep current" : "••••••••"}
                />
                {role === UserRole.STUDENT && (
                  <div className="md:col-span-2">
                    <Select
                      label="Instrument"
                      value={newUser.instrument}
                      onChange={(e) => setNewUser({...newUser, instrument: e.target.value})}
                      options={instrumentOptions}
                      icon={Music2}
                    />
                  </div>
                )}
            </div>
            
            {feedback && (
                <div className={`text-sm p-4 rounded-xl font-medium flex items-center ${feedback.includes('Success') ? 'bg-green-50 text-green-600 border border-green-100' : 'bg-red-50 text-red-600 border border-red-100'}`}>
                    {feedback}
                </div>
            )}

            <div className="pt-4 flex gap-4">
                <Button variant="secondary" onClick={() => setActiveTab('overview')} className="flex-1">Cancel</Button>
                <Button onClick={handleCreateUser} className="flex-1">{editingUserId ? 'Save Changes' : 'Create Account'}</Button>
            </div>
        </div>
      </Card>
    </div>
  );

  return (
    <div className="space-y-6">
      {activeTab === 'overview' && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <Header title="Admin Portal" subtitle="System Overview & Management" userAvatar={user.avatar} />
            <div className="flex relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                    type="text" 
                    placeholder="Search students by Name or ID..." 
                    className="pl-10 pr-4 py-2.5 bg-white rounded-xl border-none shadow-sm text-sm focus:ring-2 focus:ring-blue-500 outline-none w-full md:w-72"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>
        </div>
      )}
      
      {activeTab === 'overview' && renderOverview()}
      {activeTab === 'add_student' && renderAddUser(UserRole.STUDENT)}
      {activeTab === 'add_teacher' && renderAddUser(UserRole.TEACHER)}
    </div>
  );
};