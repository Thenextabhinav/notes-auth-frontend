import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

interface Note {
  _id?: string;
  id?: string;
  title: string;
  content: string;
  color?: string;
  isPinned?: boolean;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

export default function Dashboard() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [user, setUser] = useState<any>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [editingContent, setEditingContent] = useState("");
  const [editLoading, setEditLoading] = useState(false);
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }
    
    const userData = localStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
    }
    
    fetchNotes();
  }, [token, navigate]);

  const fetchNotes = async () => {
    try {
      setError("");
      const { data } = await axios.get("/api/notes", { 
        headers: { Authorization: `Bearer ${token}` } 
      });
      
      // Backend returns { success: true, notes: [...], pagination: {...} }
      const notesArray = data?.notes || data?.data || (Array.isArray(data) ? data : []);
      setNotes(notesArray);
    } catch (error: any) {
      console.error("Fetch notes error:", error);
      setNotes([]); // Set empty array on error
      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
      } else {
        setError("Failed to load notes");
      }
    }
  };

  const addNote = async () => {
    if (!title.trim() && !content.trim()) {
      setError("Please enter a title or content");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await axios.post("/api/notes", 
        { title: title.trim(), content: content.trim() }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTitle("");
      setContent("");
      setShowCreateForm(false);
      fetchNotes();
    } catch (error: any) {
      console.error("Add note error:", error);
      setError(error.response?.data?.message || "Failed to add note");
    } finally {
      setLoading(false);
    }
  };

  const updateNote = async (id: string, updatedTitle: string, updatedContent: string) => {
    try {
      await axios.put(`/api/notes/${id}`, 
        { title: updatedTitle, content: updatedContent }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchNotes();
    } catch (error: any) {
      console.error("Update note error:", error);
      setError(error.response?.data?.message || "Failed to update note");
    }
  };

  const startEditing = (note: Note) => {
    const id = (note._id || note.id) as string;
    if (!id) return;
    setEditingId(id);
    setEditingTitle(note.title || "");
    setEditingContent(note.content || "");
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingTitle("");
    setEditingContent("");
    setError("");
  };

  const saveEditing = async () => {
    if (!editingId) return;
    if (!editingTitle.trim() && !editingContent.trim()) {
      setError("Please enter a title or content");
      return;
    }
    setEditLoading(true);
    setError("");
    try {
      await updateNote(editingId, editingTitle.trim(), editingContent.trim());
      cancelEditing();
    } finally {
      setEditLoading(false);
    }
  };

  const deleteNote = async (id: string) => {
    try {
      await axios.delete(`/api/notes/${id}`, { 
        headers: { Authorization: `Bearer ${token}` } 
      });
      fetchNotes();
    } catch (error: any) {
      console.error("Delete note error:", error);
      setError(error.response?.data?.message || "Failed to delete note");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("keepLoggedIn");
    navigate("/login");
  };

  const maskEmail = (email: string) => {
    if (!email) return "xxxxxx@xxxx.com";
    const [localPart, domain] = email.split('@');
    if (!domain) return "xxxxxx@xxxx.com";
    
    const maskedLocal = localPart.length > 2 
      ? localPart.substring(0, 2) + 'x'.repeat(Math.min(localPart.length - 2, 4))
      : 'xx';
    
    const [domainName, extension] = domain.split('.');
    const maskedDomain = domainName.length > 1 
      ? domainName.substring(0, 1) + 'x'.repeat(Math.min(domainName.length - 1, 3))
      : 'x';
    
    return `${maskedLocal}@${maskedDomain}.${extension || 'com'}`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
           <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M20.1424 0.843087L16.9853 0L14.3248 9.89565L11.9228 0.961791L8.76555 1.80488L11.3608 11.4573L4.8967 5.01518L2.58549 7.31854L9.67576 14.3848L0.845959 12.0269L0 15.1733L9.64767 17.7496C9.53721 17.2748 9.47877 16.7801 9.47877 16.2717C9.47877 12.6737 12.4055 9.75685 16.0159 9.75685C19.6262 9.75685 22.5529 12.6737 22.5529 16.2717C22.5529 16.7768 22.4952 17.2685 22.3861 17.7405L31.1541 20.0818L32 16.9354L22.314 14.3489L31.1444 11.9908L30.2984 8.84437L20.6128 11.4308L27.0768 4.98873L24.7656 2.68538L17.7737 9.65357L20.1424 0.843087Z" fill="#367AFF"/>
<path d="M22.3776 17.7771C22.1069 18.9176 21.5354 19.9421 20.7513 20.763L27.1033 27.0935L29.4145 24.7901L22.3776 17.7771Z" fill="#367AFF"/>
<path d="M20.6871 20.8292C19.8936 21.637 18.8907 22.2398 17.7661 22.5504L20.0775 31.1472L23.2346 30.3041L20.6871 20.8292Z" fill="#367AFF"/>
<path d="M17.6481 22.5819C17.1264 22.7156 16.5795 22.7866 16.0159 22.7866C15.4121 22.7866 14.8273 22.705 14.2723 22.5523L11.9588 31.1569L15.1159 32L17.6481 22.5819Z" fill="#367AFF"/>
<path d="M14.1607 22.5205C13.0533 22.1945 12.0683 21.584 11.2909 20.7739L4.92328 27.1199L7.23448 29.4233L14.1607 22.5205Z" fill="#367AFF"/>
<path d="M11.2378 20.7178C10.4737 19.9026 9.91721 18.8917 9.65231 17.7688L0.855743 20.1179L1.7017 23.2643L11.2378 20.7178Z" fill="#367AFF"/>
</svg>

            <span className="text-lg font-semibold text-gray-900">Dashboard</span>
          </div>
          <button
            onClick={logout}
            className="text-[#367AFF] hover:text-blue-600 font-medium text-sm transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>

      <div className="px-4 py-6 space-y-6 max-w-sm md:max-w-md lg:max-w-lg mx-auto">
        {/* Welcome Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">
            Welcome, {user?.name || 'Jonas Kahnwald'} !
          </h2>
          <p className="text-sm text-gray-500">
            Email: {maskEmail(user?.email)}
          </p>
        </div>

        {/* Create Note Button */}
        {!showCreateForm ? (
          <button
            onClick={() => setShowCreateForm(true)}
            className="w-full bg-[#367AFF] hover:bg-blue-600 text-white py-3 rounded-2xl font-medium transition-colors"
          >
            Create Note
          </button>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Create New Note</h3>
            
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Note title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#367AFF] focus:border-[#367AFF] outline-none"
                disabled={loading}
              />
              
              <textarea
                placeholder="Write your note..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg h-24 resize-none focus:ring-2 focus:ring-[#367AFF] focus:border-[#367AFF] outline-none"
                disabled={loading}
              />
              
              {error && (
                <div className="text-red-600 text-sm">{error}</div>
              )}
              
              <div className="flex space-x-2">
                <button
                  onClick={addNote}
                  disabled={loading}
                  className={`flex-1 py-4 rounded-lg text-lg font-medium transition-colors ${
                    loading
                      ? "bg-gray-400 text-white cursor-not-allowed"
                      : "bg-[#367AFF] hover:bg-blue-600 text-white"
                  }`}
                >
                  {loading ? "Creating..." : "Add Note"}
                </button>
                <button
                  onClick={() => {
                    setShowCreateForm(false);
                    setTitle("");
                    setContent("");
                    setError("");
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Notes Section */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Notes</h3>
          
          <div className="space-y-2">
            {Array.isArray(notes) && notes.length > 0 ? (
              notes.map((note, index) => {
                const id = (note._id || note.id || `note-${index}`) as string;
                const isEditing = editingId === id;
                return (
                  <div 
                    key={id}
                    className="bg-white border border-gray-200 shadow-[0px_2px_6px_0px_#00000096] rounded-lg px-4 py-3 hover:bg-gray-50 transition-colors"
                  >
                    {isEditing ? (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          placeholder="Note title..."
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#367AFF] focus:border-[#367AFF] outline-none"
                          disabled={editLoading}
                        />
                        <textarea
                          value={editingContent}
                          onChange={(e) => setEditingContent(e.target.value)}
                          placeholder="Write your note..."
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg h-24 resize-none focus:ring-2 focus:ring-[#367AFF] focus:border-[#367AFF] outline-none"
                          disabled={editLoading}
                        />
                        <div className="flex space-x-2 justify-end">
                          <button
                            onClick={saveEditing}
                            disabled={editLoading}
                            className={`px-4 py-2 rounded-lg text-white ${editLoading ? 'bg-gray-400' : 'bg-[#367AFF] hover:bg-blue-600'} transition-colors`}
                          >
                            {editLoading ? 'Saving...' : 'Save'}
                          </button>
                          <button
                            onClick={cancelEditing}
                            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between" onClick={() => startEditing(note)}>
                        <div className="flex-1 cursor-text">
                          <h4 className="font-medium text-gray-900 text-sm">
                            {note.title || `Note ${index + 1}`}
                          </h4>
                          {note.content && (
                            <p className="text-xs text-gray-500 mt-1 truncate">
                              {note.content}
                            </p>
                          )}
                        </div>
                        <button
                          onClick={(e) => { e.stopPropagation(); deleteNote(id); }}
                          className="ml-3 p-1 text-red-500 hover:text-red-700 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p className="text-sm">No notes yet</p>
                <p className="text-xs mt-1">Create your first note to get started</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}