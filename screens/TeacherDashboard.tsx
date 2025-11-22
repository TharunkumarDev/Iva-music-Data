
import React, { useState, useEffect } from 'react';
import { User, UserRole, SystemNotification } from '../types';
import { Card, Header, Button, Badge, Input, Select } from '../components/UI';
import { Users, CheckSquare, PlusCircle, Video, Clock, MoreVertical, Search, Bell, TrendingUp, Pencil, Trash2, Music2 } from 'lucide-react';
import { MockService } from '../services/mockData';

export const TeacherDashboard = ({ user }: { user: User }) => {
  const [studentCount, setStudentCount] = useState(0);
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Edit Mode States
  const [editingStudent, setEditingStudent] = useState<User | null>(null);
  const [editForm, setEditForm] = useState({ name: '', username: '', password: '', instrument: '' });
  const [editFeedback, setEditFeedback] = useState('');

  const instrumentOptions = [
    { value: 'Drums', label: 'Drums' },
    { value: 'Guitar', label: 'Guitar' },
    { value: 'Piano', label: 'Piano' },
    { value: 'Keyboard', label: 'Keyboard' },
  ];

  useEffect(() => {
    updateDashboardData();
  }, []);

  const updateDashboardData = () => {
    const stats = MockService.getStats();
    setStudentCount(stats.studentCount);
    
    const notifs = MockService.getNotifications(UserRole.TEACHER);
    setNotifications(notifs);

    const allStudents = MockService.getUsersByRole(UserRole.STUDENT);
    setStudents(allStudents);
  };

  const handleEditClick = (student: User) => {
    setEditingStudent(student);
    setEditForm({ 
        name: student.name, 
        username: student.username, 
        password: '', 
        instrument: student.instrument || '' 
    });
    setEditFeedback('');
  };

  const handleCancelEdit = () => {
    setEditingStudent(null);
    setEditForm({ name: '', username: '', password: '', instrument: '' });
  };

  const handleSaveEdit = () => {
    if (!editForm.name || !editForm.username) {
        setEditFeedback('Please fill in all fields');
        return;
    }
    
    if (editingStudent) {
        const updatedUser = {
            ...editingStudent,
            name: editForm.name,
            username: editForm.username,
            instrument: editForm.instrument,
            // Only include password in update if it's not empty
            ...(editForm.password ? { password: editForm.password } : {})
        };
        
        MockService.updateUser(updatedUser);
        setEditFeedback('Student updated successfully!');
        
        // Update local list - merge changes to keep existing data valid
        setStudents(prev => prev.map(s => s.id === editingStudent.id ? { ...s, ...updatedUser } : s));
        
        setTimeout(() => {
            setEditingStudent(null);
            setEditFeedback('');
        }, 1000);
    }
  };

  const handleDeleteClick = (id: string) => {
    if (window.confirm('Are you sure you want to remove this student from the directory?')) {
        MockService.deleteUser(id);
        setStudents(prev => prev.filter(s => s.id !== id));
        setStudentCount(prev => prev - 1);
    }
  };

  const filteredStudents = students.filter(student => 
    student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (editingStudent) {
      return (
        <div className="max-w-2xl mx-auto animate-fade-in pt-8">
            <Button variant="ghost" className="mb-6 pl-0 hover:bg-transparent" onClick={handleCancelEdit}>← Back to Dashboard</Button>
            
            <Card className="p-8">
                <div className="flex items-center gap-4 mb-8 border-b border-slate-100 pb-6">
                    <div className="w-16 h-16 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center">
                        <Pencil size={28} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800">Edit Student Details</h2>
                        <p className="text-slate-500">Update information for {editingStudent.name}</p>
                    </div>
                </div>

                <div className="space-y-6">
                    <Input 
                        label="Full Name" 
                        value={editForm.name} 
                        onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                    />
                    <Input 
                        label="ID Number" 
                        value={editForm.username} 
                        onChange={(e) => setEditForm({...editForm, username: e.target.value})}
                    />
                     <Select
                        label="Instrument"
                        value={editForm.instrument}
                        onChange={(e) => setEditForm({...editForm, instrument: e.target.value})}
                        options={instrumentOptions}
                        icon={Music2}
                    />
                     <Input 
                        label="New Password (Optional)" 
                        type="password"
                        value={editForm.password} 
                        onChange={(e) => setEditForm({...editForm, password: e.target.value})}
                        placeholder="Leave blank to keep current"
                    />
                    
                    {editFeedback && (
                        <div className={`text-sm p-4 rounded-xl font-medium flex items-center ${editFeedback.includes('success') ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                            {editFeedback}
                        </div>
                    )}

                    <div className="pt-4 flex gap-4">
                        <Button variant="secondary" onClick={handleCancelEdit} className="flex-1">Cancel</Button>
                        <Button onClick={handleSaveEdit} className="flex-1">Save Changes</Button>
                    </div>
                </div>
            </Card>
        </div>
      );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <Header 
            title="Teacher Dashboard" 
            subtitle="Manage your classes, students and assignments."
            userAvatar={user.avatar} 
        />
        <div className="flex relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
                type="text" 
                placeholder="Search students..." 
                className="pl-10 pr-4 py-2.5 bg-white rounded-xl border-none shadow-sm text-sm focus:ring-2 focus:ring-blue-500 outline-none w-full md:w-64"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
            />
        </div>
      </div>

      {/* Stats & Notifications Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Total Students Card */}
          <Card className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white border-none shadow-xl shadow-blue-500/20 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <Users size={120} />
              </div>
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-2 text-blue-100">
                    <Users size={20} />
                    <span className="font-medium text-sm uppercase tracking-wide">Total Students</span>
                </div>
                <h2 className="text-4xl font-bold mb-4">{studentCount}</h2>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2 inline-flex items-center gap-2 text-xs font-medium">
                    <TrendingUp size={14} className="text-green-300" />
                    <span>Enrolled in Academy</span>
                </div>
              </div>
          </Card>

          {/* Notifications Panel */}
          <Card className="lg:col-span-2 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2">
                      <Bell size={18} className="text-orange-500" />
                      Notifications
                  </h3>
                  <span className="bg-orange-100 text-orange-600 text-xs font-bold px-2 py-1 rounded-full">{notifications.length} New</span>
              </div>
              <div className="space-y-3 overflow-y-auto max-h-[120px] pr-2">
                  {notifications.length > 0 ? notifications.map((notif) => (
                      <div key={notif.id} className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                          <div className={`w-2 h-2 mt-2 rounded-full flex-shrink-0 ${notif.type === 'success' ? 'bg-green-500' : 'bg-blue-500'}`}></div>
                          <div>
                              <p className="text-sm font-medium text-slate-700 leading-tight">{notif.message}</p>
                              <p className="text-xs text-slate-400 mt-1">{notif.time}</p>
                          </div>
                      </div>
                  )) : (
                      <div className="text-center text-slate-400 py-4 text-sm">No new notifications</div>
                  )}
              </div>
          </Card>
      </div>

      {/* Quick Actions Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
            { icon: CheckSquare, label: 'Mark Attendance', color: 'text-blue-600', bg: 'bg-blue-50' },
            { icon: PlusCircle, label: 'Assign Homework', color: 'text-purple-600', bg: 'bg-purple-50' },
            { icon: Video, label: 'Upload Lesson', color: 'text-green-600', bg: 'bg-green-50' },
            { icon: Users, label: 'Student List', color: 'text-orange-600', bg: 'bg-orange-50' }
        ].map((action, idx) => (
            <Card key={idx} className="flex flex-col items-center justify-center py-8 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer border border-transparent hover:border-slate-100 group">
                <div className={`${action.bg} p-4 rounded-2xl ${action.color} mb-4 group-hover:scale-110 transition-transform`}>
                    <action.icon size={28} />
                </div>
                <span className="font-bold text-slate-700">{action.label}</span>
            </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Today's Schedule */}
          <div>
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-slate-800 text-xl">Today's Classes</h3>
                <Button variant="ghost" className="text-sm">View Calendar</Button>
            </div>
            <div className="space-y-4">
            {[
                { time: '10:00 AM', class: 'Grade 4 - Theory', students: 12, room: 'Room 101' },
                { time: '02:00 PM', class: 'Grade 5 - Piano Practical', students: 8, room: 'Hall A' }
            ].map((item, i) => (
                <Card key={i} className="flex flex-col sm:flex-row sm:items-center justify-between p-6 gap-4 group hover:border-l-4 hover:border-l-blue-500 transition-all">
                <div className="flex items-center gap-6">
                    <div className="flex flex-col items-center justify-center bg-blue-50 w-16 h-16 rounded-2xl flex-shrink-0">
                        <Clock size={20} className="text-blue-500 mb-1" />
                        <span className="text-xs font-bold text-blue-700">{item.time.split(' ')[0]}</span>
                    </div>
                    <div>
                        <h4 className="font-bold text-lg text-slate-800 group-hover:text-blue-600 transition-colors">{item.class}</h4>
                        <div className="flex items-center text-sm text-slate-500 mt-1 gap-3">
                            <span className="flex items-center gap-1"><Users size={14}/> {item.students} Students</span>
                            <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                            <span>{item.room}</span>
                        </div>
                    </div>
                </div>
                <Button variant="secondary" className="sm:w-auto w-full text-sm">Start Class</Button>
                </Card>
            ))}
            </div>
          </div>

          {/* Recent Submissions */}
          <div>
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-slate-800 text-xl">Recent Homework</h3>
                <Button variant="ghost" className="text-sm">All Submissions</Button>
            </div>
            <Card className="p-0 overflow-hidden">
                <div className="bg-slate-50/50 p-4 border-b border-slate-100 flex text-xs font-bold text-slate-400 uppercase tracking-wider">
                    <div className="flex-1">Student</div>
                    <div className="flex-1">Assignment</div>
                    <div className="w-24 text-right">Status</div>
                </div>
                <div className="divide-y divide-slate-100">
                    {[
                        { name: 'Alice Melody', task: 'C Major Scale Video', status: 'submitted', time: '2h ago' },
                        { name: 'John Doe', task: 'Theory Worksheet 3', status: 'late', time: '1d ago' },
                        { name: 'Sarah Keys', task: 'Sight Reading Ex', status: 'submitted', time: '3h ago' },
                    ].map((sub, i) => (
                        <div key={i} className="p-4 flex items-center hover:bg-slate-50 transition-colors cursor-pointer">
                            <div className="flex-1">
                                <div className="font-bold text-slate-700 text-sm">{sub.name}</div>
                                <div className="text-xs text-slate-400">{sub.time}</div>
                            </div>
                            <div className="flex-1 text-sm text-slate-600">{sub.task}</div>
                            <div className="w-24 text-right">
                                <Badge color={sub.status === 'submitted' ? 'green' : 'red'}>
                                    {sub.status === 'submitted' ? 'On Time' : 'Late'}
                                </Badge>
                            </div>
                        </div>
                    ))}
                </div>
            </Card>
          </div>
      </div>

      {/* Student Directory - Filtered by Search */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-xl">Student Directory</h3>
            <Badge color="blue">{filteredStudents.length} Found</Badge>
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
};