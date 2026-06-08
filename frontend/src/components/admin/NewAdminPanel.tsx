// src/components/admin/NewAdminPanel.tsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  FiImage, FiBookOpen, FiHome, FiMail, FiMessageSquare, FiHelpCircle, 
  FiStar, FiImage as FiHeroImage, FiMail as FiNewsletter, FiFileText, 
  FiBriefcase, FiTool, FiDollarSign, FiPieChart, FiSettings, 
  FiCreditCard, FiCalendar, FiTool as FiServices, FiZap,
  FiBarChart2, FiUsers, FiCpu, FiMessageCircle, FiUser,
  FiRefreshCw, FiTrash2, FiEdit2, FiPlus, FiSearch, FiLogOut,
  FiSend, FiX, FiChevronLeft, FiChevronRight
} from 'react-icons/fi';

// ==================== ALL DATABASE TABLES ====================
const TABLES = [
  { name: "banners", icon: <FiImage size={18} />, label: "Banners" },
  { name: "blog_posts", icon: <FiBookOpen size={18} />, label: "Blog Posts" },
  { name: "company_info", icon: <FiHome size={18} />, label: "Company Info" },
  { name: "contact_messages", icon: <FiMail size={18} />, label: "Contact Messages" },
  { name: "cta_section", icon: <FiMessageSquare size={18} />, label: "CTA Section" },
  { name: "faqs", icon: <FiHelpCircle size={18} />, label: "FAQs" },
  { name: "features", icon: <FiStar size={18} />, label: "Features" },
  { name: "hero_section", icon: <FiHeroImage size={18} />, label: "Hero Section" },
  { name: "newsletter_subscribers", icon: <FiNewsletter size={18} />, label: "Newsletter" },
  { name: "pages", icon: <FiFileText size={18} />, label: "Pages" },
  { name: "portfolio", icon: <FiBriefcase size={18} />, label: "Portfolio" },
  { name: "portfolio_technologies", icon: <FiTool size={18} />, label: "Portfolio Tech" },
  { name: "pricing_features", icon: <FiDollarSign size={18} />, label: "Pricing Features" },
  { name: "pricing_plans", icon: <FiPieChart size={18} />, label: "Pricing Plans" },
  { name: "process_steps", icon: <FiSettings size={18} />, label: "Process Steps" },
  { name: "plan_purchases", icon: <FiCreditCard size={18} />, label: "Plan Purchases" },
  { name: "appointments", icon: <FiCalendar size={18} />, label: "Appointments" },
  { name: "services", icon: <FiServices size={18} />, label: "Services" },
  { name: "service_features", icon: <FiZap size={18} />, label: "Service Features" },
  { name: "statistics", icon: <FiBarChart2 size={18} />, label: "Statistics" },
  { name: "team_members", icon: <FiUsers size={18} />, label: "Team Members" },
  { name: "technologies", icon: <FiCpu size={18} />, label: "Technologies" },
  { name: "testimonials", icon: <FiMessageCircle size={18} />, label: "Testimonials" },
  { name: "users", icon: <FiUser size={18} />, label: "Users" }
];

// ==================== MAIN ADMIN PANEL ====================
export default function NewAdminPanel() {
  const [activeTable, setActiveTable] = useState(TABLES[0].name);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isMobile, setIsMobile] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    const token = localStorage.getItem("adminToken");
    const userStr = localStorage.getItem("adminUser");

    if (!token || !userStr) {
      navigate("/admin-login");
      return;
    }

    try {
      setUser(JSON.parse(userStr));
    } catch {
      navigate("/admin-login");
    }
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const logout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");
    navigate("/");
  };

  const activeTableData = TABLES.find(t => t.name === activeTable);

  const filteredTables = TABLES.filter(t => 
    t.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleTableSelect = (tableName: string) => {
    setActiveTable(tableName);
    if (isMobile) {
      setSidebarOpen(false);
    }
  };

  return (
    <div style={{ 
      display: "flex", 
      height: "100vh", 
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      background: "#0a0a0a",
      overflow: "hidden"
    }}>
      {/* Sidebar */}
      <div style={{
        width: sidebarOpen ? (isMobile ? "260px" : "280px") : (isMobile ? "0px" : "72px"),
        background: "#111111",
        color: "#ffffff",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        display: "flex",
        flexDirection: "column",
        borderRight: "1px solid #222222",
        position: "relative",
        zIndex: 50,
        flexShrink: 0,
        overflowX: "hidden",
        boxShadow: sidebarOpen && isMobile ? "0 0 20px rgba(0,0,0,0.5)" : "none"
      }}>
        {/* Mobile Overlay */}
        {isMobile && sidebarOpen && (
          <div 
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: "rgba(0,0,0,0.5)",
              zIndex: -1
            }}
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar Header */}
        <div style={{
          padding: sidebarOpen ? "16px 16px" : "16px 0",
          borderBottom: "1px solid #222222",
          display: "flex",
          alignItems: "center",
          justifyContent: sidebarOpen ? "space-between" : "center",
          minHeight: "60px"
        }}>
          {sidebarOpen ? (
            <>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div style={{
                  width: "36px",
                  height: "36px",
                  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  borderRadius: "10px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "16px",
                  fontWeight: "700",
                  color: "#ffffff"
                }}>A</div>
                <div>
                  <span style={{ fontSize: isMobile ? "15px" : "16px", fontWeight: "700", color: "#ffffff" }}>Admin</span>
                  <p style={{ margin: "2px 0 0", fontSize: "9px", color: "#888888" }}>Dashboard</p>
                </div>
              </div>
              <button 
                onClick={() => setSidebarOpen(false)} 
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#666666",
                  cursor: "pointer",
                  width: "28px",
                  height: "28px",
                  borderRadius: "6px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                <FiChevronLeft size={16} />
              </button>
            </>
          ) : (
            <button 
              onClick={() => setSidebarOpen(true)} 
              style={{
                background: "transparent",
                border: "none",
                color: "#666666",
                cursor: "pointer",
                width: "36px",
                height: "36px",
                borderRadius: "8px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              <FiChevronRight size={18} />
            </button>
          )}
        </div>

        {/* Search Bar */}
        {sidebarOpen && (
          <div style={{ padding: "16px 16px 12px" }}>
            <div style={{ position: "relative" }}>
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: "100%",
                  padding: "8px 8px 8px 32px",
                  background: "#1a1a1a",
                  border: "1px solid #222222",
                  borderRadius: "8px",
                  color: "#ffffff",
                  fontSize: "12px",
                  outline: "none"
                }}
              />
              <FiSearch size={12} style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", color: "#555555" }} />
            </div>
          </div>
        )}

        {/* Menu Items */}
        <div style={{
          flex: 1,
          overflowY: "auto",
          padding: sidebarOpen ? "8px 12px" : "8px 4px"
        }}>
          {sidebarOpen && (
            <div style={{
              fontSize: "9px",
              fontWeight: "600",
              textTransform: "uppercase",
              letterSpacing: "1px",
              color: "#555555",
              margin: "12px 8px 8px",
              paddingLeft: "4px"
            }}>
              Modules
            </div>
          )}

          {filteredTables.map((table) => {
            const isActive = activeTable === table.name;
            return (
              <div
                key={table.name}
                onClick={() => handleTableSelect(table.name)}
                style={{
                  padding: sidebarOpen ? "8px 12px" : "10px 0",
                  marginBottom: "2px",
                  background: isActive ? "rgba(102, 126, 234, 0.15)" : "transparent",
                  borderRadius: "8px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: sidebarOpen ? "flex-start" : "center",
                  color: isActive ? "#667eea" : "#888888",
                  border: isActive ? "1px solid rgba(102, 126, 234, 0.3)" : "1px solid transparent",
                  transition: "all 0.2s"
                }}
                title={!sidebarOpen ? table.label : ""}
              >
                <span style={{ fontSize: "16px", marginRight: sidebarOpen ? "10px" : 0 }}>
                  {table.icon}
                </span>
                {sidebarOpen && (
                  <span style={{ fontSize: "12px", fontWeight: isActive ? "600" : "500" }}>
                    {table.label}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Logout Button */}
        <div style={{ padding: sidebarOpen ? "16px" : "12px", borderTop: "1px solid #222222", background: "#0f0f0f" }}>
          <button
            onClick={logout}
            style={{
              width: "100%",
              padding: "10px",
              background: "transparent",
              color: "#ff6b6b",
              border: "1px solid #333333",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "12px",
              fontWeight: "500",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px"
            }}
          >
            <FiLogOut size={14} />
            {sidebarOpen && "Logout"}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ 
        flex: 1, 
        display: "flex", 
        flexDirection: "column", 
        background: "#0a0a0a",
        overflow: "hidden"
      }}>
        {/* Top Bar */}
        <div style={{
          background: "rgba(17, 17, 17, 0.95)",
          backdropFilter: "blur(20px)",
          padding: isMobile ? "12px 16px" : "16px 24px",
          borderBottom: "1px solid #222222",
          display: "flex",
          flexDirection: isMobile ? "column" : "row",
          justifyContent: "space-between",
          alignItems: isMobile ? "flex-start" : "center",
          gap: isMobile ? "12px" : "0"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            {isMobile && !sidebarOpen && (
              <button
                onClick={() => setSidebarOpen(true)}
                style={{
                  background: "#1a1a1a",
                  border: "1px solid #333333",
                  borderRadius: "8px",
                  width: "36px",
                  height: "36px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  color: "#888888"
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="3" y1="12" x2="21" y2="12"/>
                  <line x1="3" y1="6" x2="21" y2="6"/>
                  <line x1="3" y1="18" x2="21" y2="18"/>
                </svg>
              </button>
            )}
            
            <div style={{
              width: isMobile ? "36px" : "44px",
              height: isMobile ? "36px" : "44px",
              background: "linear-gradient(135deg, rgba(102, 126, 234, 0.2) 0%, rgba(118, 75, 162, 0.2) 100%)",
              borderRadius: "10px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "1px solid rgba(102, 126, 234, 0.3)",
              fontSize: isMobile ? "18px" : "22px"
            }}>
              {activeTableData?.icon}
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: isMobile ? "18px" : "22px", fontWeight: "700", color: "#ffffff" }}>
                {activeTableData?.label}
              </h1>
              <p style={{ margin: "2px 0 0", color: "#666666", fontSize: isMobile ? "10px" : "12px" }}>
                Manage {activeTableData?.label.toLowerCase()} records
              </p>
            </div>
          </div>

          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: isMobile ? "6px 10px" : "6px 12px",
            background: "#1a1a1a",
            borderRadius: "10px",
            border: "1px solid #222222"
          }}>
            <div style={{
              width: isMobile ? "28px" : "32px",
              height: isMobile ? "28px" : "32px",
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: isMobile ? "11px" : "12px",
              fontWeight: "600",
              color: "#ffffff"
            }}>
              {user?.name?.charAt(0) || 'A'}
            </div>
            {!isMobile && (
              <div>
                <div style={{ fontSize: "13px", fontWeight: "600", color: "#ffffff" }}>{user?.name || 'Admin User'}</div>
                <div style={{ fontSize: "10px", color: "#667eea" }}>Super Admin</div>
              </div>
            )}
          </div>
        </div>

        {/* Content Area */}
        <div style={{ 
          flex: 1, 
          padding: isMobile ? "12px" : "20px 24px", 
          overflowY: "auto"
        }}>
          <DataTable table={activeTable} isMobile={isMobile} />
        </div>
      </div>
    </div>
  );
}

// ==================== DATA TABLE COMPONENT (FIXED SCROLL) ====================
const DataTable = ({ table, isMobile }: { table: string; isMobile: boolean }) => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editingRow, setEditingRow] = useState<any>(null);
  const [addingNew, setAddingNew] = useState(false);
  const [newRecord, setNewRecord] = useState<any>({});
  const [message, setMessage] = useState<{text: string, type: 'success' | 'error'} | null>(null);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState({ to: '', name: '', subject: '', message: '', type: '' });
  const [uploadingImage, setUploadingImage] = useState(false);
  const rowsPerPage = isMobile ? 8 : 12;

  const API_URL = 'http://localhost:8000/api';

  const uploadImage = async (file: File): Promise<string | null> => {
    const formData = new FormData();
    formData.append('image', file);
    
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${API_URL}/upload.php`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      
      const result = await response.json();
      if (result.success) return result.url;
      return null;
    } catch (error) {
      console.error('Upload error:', error);
      return null;
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, isNew: boolean = false, field: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setUploadingImage(true);
    const imageUrl = await uploadImage(file);
    
    if (imageUrl) {
      if (isNew) {
        setNewRecord({ ...newRecord, [field]: imageUrl });
      } else if (editingRow) {
        setEditingRow({ ...editingRow, [field]: imageUrl });
      }
      showMessage("Image uploaded successfully!", "success");
    } else {
      showMessage("Image upload failed!", "error");
    }
    setUploadingImage(false);
  };

  useEffect(() => {
    fetchData();
  }, [table]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${API_URL}/admin/${table}`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json'
        }
      });
      
      const result = await response.json();
      
      if (result.data) {
        setData(result.data);
      } else if (Array.isArray(result)) {
        setData(result);
      } else {
        setData([]);
      }
    } catch (error) {
      showMessage("Failed to load data", "error");
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (text: string, type: 'success' | 'error') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this record?")) return;
    try {
      const token = localStorage.getItem('adminToken');
      await fetch(`${API_URL}/admin/${table}/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      showMessage("Record deleted", "success");
      fetchData();
    } catch {
      showMessage("Delete failed", "error");
    }
  };

  const handleBulkDelete = async () => {
    if (selectedRows.length === 0) return;
    if (!window.confirm(`Delete ${selectedRows.length} records?`)) return;
    
    try {
      const token = localStorage.getItem('adminToken');
      await Promise.all(selectedRows.map(id => 
        fetch(`${API_URL}/admin/${table}/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ));
      setSelectedRows([]);
      showMessage(`${selectedRows.length} records deleted`, "success");
      fetchData();
    } catch {
      showMessage("Bulk delete failed", "error");
    }
  };

  const handleUpdate = async () => {
    if (!editingRow) return;
    try {
      const token = localStorage.getItem('adminToken');
      await fetch(`${API_URL}/admin/${table}/${editingRow.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(editingRow)
      });
      setEditingRow(null);
      showMessage("Record updated", "success");
      fetchData();
    } catch {
      showMessage("Update failed", "error");
    }
  };

  const handleCreate = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      await fetch(`${API_URL}/admin/${table}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newRecord)
      });
      setAddingNew(false);
      setNewRecord({});
      showMessage("Record created", "success");
      fetchData();
    } catch {
      showMessage("Create failed", "error");
    }
  };

  const handleEmailReply = (row: any, type: 'plan' | 'appointment') => {
    let email = '';
    let name = '';
    let subject = '';
    let message = '';
    
    if (type === 'plan') {
      email = row.email || row.customer_email;
      name = row.name || row.full_name;
      subject = `Re: ${row.plan_name || 'Plan'} Purchase Inquiry - ${name}`;
      message = `Dear ${name},\n\nThank you for your interest in our ${row.plan_name || 'plan'} plan.\n\n`;
    } else if (type === 'appointment') {
      email = row.email || row.customer_email;
      name = row.full_name || row.name || row.customer_name;
      subject = `Re: Your Appointment on ${row.appointment_date || ''} - ${name}`;
      message = `Dear ${name},\n\nThank you for scheduling an appointment with us on ${row.appointment_date} at ${row.appointment_time || 'your preferred time'}.\n\n`;
    }
    
    setSelectedEmail({ to: email, name, subject, message, type });
    setShowEmailModal(true);
  };

  const handleSendEmail = async (emailData: any) => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${API_URL}/send-email`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          to: emailData.to,
          subject: emailData.subject,
          message: emailData.message,
          name: emailData.name
        })
      });

      const result = await response.json();

      if (result.success) {
        showMessage("Email sent successfully!", "success");
        setShowEmailModal(false);
      } else {
        showMessage(result.error || "Failed to send email", "error");
      }
    } catch (error) {
      showMessage("Network error", "error");
    }
  };

  const filteredData = data.filter(row =>
    Object.values(row).some(val =>
      String(val).toLowerCase().includes(search.toLowerCase())
    )
  );

  const totalPages = Math.ceil(filteredData.length / rowsPerPage);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const formatLabel = (key: string) => {
    return key.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  };

  const toggleRowSelection = (id: number) => {
    setSelectedRows(prev =>
      prev.includes(id) ? prev.filter(rowId => rowId !== id) : [...prev, id]
    );
  };

  const toggleAllRows = () => {
    if (selectedRows.length === paginatedData.length) {
      setSelectedRows([]);
    } else {
      setSelectedRows(paginatedData.map(row => row.id));
    }
  };

  const isImageField = (key: string) => {
    return key.includes('image') || key.includes('img') || key.includes('photo') || key.includes('icon');
  };

  const hasEmailField = (row: any) => {
    return row.email || row.customer_email;
  };

  // ALL COLUMNS VISIBLE - Mobile par bhi saare columns dikhenge
  const getAllColumns = (row: any) => {
    return Object.entries(row).filter(([key]) => key !== 'id');
  };

  return (
    <div style={{ 
      background: "#111111", 
      borderRadius: "12px", 
      border: "1px solid #222222",
      overflow: "hidden"
    }}>
      {/* Toast Message */}
      {message && (
        <div style={{
          position: "fixed", 
          top: "16px", 
          right: "16px", 
          padding: "10px 16px",
          background: message.type === 'success' 
            ? "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" 
            : "linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)",
          color: "#ffffff",
          borderRadius: "8px", 
          zIndex: 1000,
          fontSize: isMobile ? "11px" : "12px", 
          fontWeight: "500",
          boxShadow: "0 4px 12px rgba(0,0,0,0.3)"
        }}>
          {message.text}
        </div>
      )}

      {/* Toolbar */}
      <div style={{ 
        padding: isMobile ? "12px" : "16px", 
        borderBottom: "1px solid #222222",
        display: "flex", 
        flexDirection: isMobile ? "column" : "row",
        justifyContent: "space-between",
        alignItems: isMobile ? "stretch" : "center",
        gap: "12px",
        background: "#0f0f0f"
      }}>
        <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ position: "relative", flex: isMobile ? 1 : "auto" }}>
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                padding: "8px 8px 8px 32px",
                background: "#1a1a1a",
                border: "1px solid #333333",
                borderRadius: "8px",
                width: isMobile ? "100%" : "220px",
                fontSize: isMobile ? "12px" : "13px",
                color: "#ffffff",
                outline: "none"
              }}
            />
            <FiSearch size={12} style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", color: "#555555" }} />
          </div>

          {selectedRows.length > 0 && (
            <button
              onClick={handleBulkDelete}
              style={{
                padding: "6px 12px",
                background: "rgba(255, 107, 107, 0.1)",
                color: "#ff6b6b",
                border: "1px solid rgba(255, 107, 107, 0.3)",
                borderRadius: "6px",
                cursor: "pointer",
                fontSize: isMobile ? "11px" : "12px",
                fontWeight: "500",
                display: "flex",
                alignItems: "center",
                gap: "4px"
              }}
            >
              <FiTrash2 size={12} />
              Delete ({selectedRows.length})
            </button>
          )}

          <button 
            onClick={fetchData}
            style={{
              padding: "6px 12px",
              background: "#1a1a1a",
              border: "1px solid #333333",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: isMobile ? "11px" : "12px",
              color: "#888888",
              display: "flex",
              alignItems: "center",
              gap: "4px"
            }}
          >
            <FiRefreshCw size={12} />
            {!isMobile && "Refresh"}
          </button>
        </div>

        <button
          onClick={() => {
            setAddingNew(true);
            if (data[0]) {
              const empty: any = {};
              Object.keys(data[0]).forEach(key => {
                if (key !== 'id' && key !== 'created_at' && key !== 'updated_at') {
                  empty[key] = '';
                }
              });
              setNewRecord(empty);
            }
          }}
          style={{
            padding: isMobile ? "8px 16px" : "10px 20px",
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            color: "#ffffff",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: isMobile ? "12px" : "13px",
            fontWeight: "500",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "6px"
          }}
        >
          <FiPlus size={14} />
          {isMobile ? "Add" : "Add New"}
        </button>
      </div>

      {/* Table - FIXED: Proper horizontal scroll */}
      <div style={{ 
        overflowX: "auto", 
        WebkitOverflowScrolling: "touch",
        maxWidth: "100%"
      }}>
        {loading ? (
          <div style={{ textAlign: "center", padding: "40px 20px" }}>
            <div style={{
              display: "inline-block",
              width: "32px",
              height: "32px",
              border: "2px solid #222222",
              borderTop: "2px solid #667eea",
              borderRadius: "50%",
              animation: "spin 1s linear infinite"
            }} />
            <p style={{ marginTop: "12px", color: "#666666", fontSize: "12px" }}>Loading data...</p>
          </div>
        ) : (
          <>
            {paginatedData.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px 20px", color: "#555555" }}>
                <div style={{ fontSize: "40px", marginBottom: "12px", opacity: 0.3 }}>📭</div>
                <p style={{ color: "#888888", fontSize: "13px" }}>No records found</p>
              </div>
            ) : (
              <>
                <table style={{ 
                  width: "100%", 
                  borderCollapse: "collapse", 
                  minWidth: isMobile ? "750px" : "auto",
                  display: "table"
                }}>
                  <thead>
                    <tr style={{ background: "#0a0a0a" }}>
                      <th style={{ padding: "10px 8px", width: "36px", borderBottom: "1px solid #222222", position: "sticky", left: 0, background: "#0a0a0a", zIndex: 1 }}>
                        <input
                          type="checkbox"
                          checked={selectedRows.length === paginatedData.length && paginatedData.length > 0}
                          onChange={toggleAllRows}
                          style={{ width: "14px", height: "14px", cursor: "pointer", accentColor: "#667eea" }}
                        />
                      </th>
                      {paginatedData[0] && getAllColumns(paginatedData[0]).map(([key]) => (
                        <th key={key} style={{ 
                          padding: isMobile ? "8px 6px" : "10px 12px", 
                          textAlign: "left", 
                          fontWeight: "600", 
                          color: "#888888",
                          fontSize: isMobile ? "9px" : "10px",
                          textTransform: "uppercase",
                          letterSpacing: "0.5px",
                          borderBottom: "1px solid #222222",
                          whiteSpace: "nowrap"
                        }}>
                          {formatLabel(key)}
                        </th>
                      ))}
                      <th style={{ 
                        padding: isMobile ? "8px 6px" : "10px 12px", 
                        textAlign: "center", 
                        width: isMobile ? "130px" : "180px",
                        borderBottom: "1px solid #222222",
                        whiteSpace: "nowrap"
                      }}>
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedData.map((row) => (
                      <tr key={row.id} style={{ 
                        background: selectedRows.includes(row.id) ? 'rgba(102, 126, 234, 0.08)' : '#111111',
                        borderBottom: "1px solid #1a1a1a"
                      }}>
                        <td style={{ padding: "10px 8px", textAlign: "center", position: "sticky", left: 0, background: selectedRows.includes(row.id) ? 'rgba(102, 126, 234, 0.08)' : '#111111', zIndex: 1 }}>
                          <input
                            type="checkbox"
                            checked={selectedRows.includes(row.id)}
                            onChange={() => toggleRowSelection(row.id)}
                            style={{ width: "14px", height: "14px", cursor: "pointer", accentColor: "#667eea" }}
                          />
                        </td>
                        {getAllColumns(row).map(([key, val], i) => {
                          const isImage = isImageField(key);
                          return (
                            <td key={i} style={{ 
                              padding: isMobile ? "8px 6px" : "10px 12px", 
                              color: "#e0e0e0", 
                              fontSize: isMobile ? "10px" : "12px",
                              maxWidth: isMobile ? "150px" : "250px",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap"
                            }}>
                              {isImage && val ? (
                                val.startsWith('http') || val.startsWith('/') || val.startsWith('uploads/') ? (
                                  <img 
                                    src={val} 
                                    alt={key}
                                    style={{
                                      width: "28px",
                                      height: "28px",
                                      objectFit: "cover",
                                      borderRadius: "4px",
                                      border: "1px solid #333333"
                                    }}
                                  />
                                ) : (
                                  <span style={{ fontSize: "20px" }}>{val}</span>
                                )
                              ) : (
                                <span title={String(val)}>
                                  {val !== null && val !== undefined ? String(val).substring(0, isMobile ? 25 : 60) : '-'}
                                  {String(val).length > (isMobile ? 25 : 60) && '...'}
                                </span>
                              )}
                              </td>
                          );
                        })}
                        <td style={{ padding: isMobile ? "8px 4px" : "10px 12px", textAlign: "center" }}>
                          <div style={{ display: "flex", gap: "4px", justifyContent: "center", flexWrap: "wrap" }}>
                            {hasEmailField(row) && (
                              <button
                                onClick={() => {
                                  if (table === 'plan_purchases') handleEmailReply(row, 'plan');
                                  else if (table === 'appointments') handleEmailReply(row, 'appointment');
                                  else handleEmailReply(row, 'plan');
                                }}
                                style={{
                                  padding: isMobile ? "4px 8px" : "6px 10px",
                                  background: "rgba(102, 126, 234, 0.15)",
                                  color: "#667eea",
                                  border: "1px solid rgba(102, 126, 234, 0.3)",
                                  borderRadius: "6px",
                                  cursor: "pointer",
                                  fontSize: isMobile ? "9px" : "11px",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "3px"
                                }}
                              >
                                <FiSend size={10} />
                                {!isMobile && "Reply"}
                              </button>
                            )}
                            
                            <button
                              onClick={() => setEditingRow(row)}
                              style={{
                                padding: isMobile ? "4px 8px" : "6px 10px",
                                background: "#1a1a1a",
                                color: "#888888",
                                border: "1px solid #333333",
                                borderRadius: "6px",
                                cursor: "pointer",
                                fontSize: isMobile ? "9px" : "11px",
                                display: "flex",
                                alignItems: "center",
                                gap: "3px"
                              }}
                            >
                              <FiEdit2 size={10} />
                              {!isMobile && "Edit"}
                            </button>
                            
                            <button
                              onClick={() => handleDelete(row.id)}
                              style={{
                                padding: isMobile ? "4px 8px" : "6px 10px",
                                background: "transparent",
                                color: "#ff6b6b",
                                border: "1px solid rgba(255, 107, 107, 0.3)",
                                borderRadius: "6px",
                                cursor: "pointer",
                                fontSize: isMobile ? "9px" : "11px",
                                display: "flex",
                                alignItems: "center",
                                gap: "3px"
                              }}
                            >
                              <FiTrash2 size={10} />
                              {!isMobile && "Del"}
                            </button>
                          </div>
                         </td>
                       </tr>
                    ))}
                  </tbody>
                </table>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    gap: isMobile ? "4px" : "6px",
                    padding: isMobile ? "12px" : "16px",
                    borderTop: "1px solid #222222",
                    background: "#0f0f0f",
                    flexWrap: "wrap"
                  }}>
                    <button
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      style={{
                        padding: isMobile ? "6px 10px" : "6px 12px",
                        background: currentPage === 1 ? "#1a1a1a" : "#222222",
                        border: "1px solid #333333",
                        borderRadius: "6px",
                        cursor: currentPage === 1 ? "not-allowed" : "pointer",
                        color: currentPage === 1 ? "#555555" : "#ffffff",
                        fontSize: isMobile ? "10px" : "11px",
                        display: "flex",
                        alignItems: "center",
                        gap: "3px"
                      }}
                    >
                      <FiChevronLeft size={12} />
                      {!isMobile && "Prev"}
                    </button>
                    
                    <div style={{ display: "flex", gap: isMobile ? "3px" : "4px", flexWrap: "wrap", justifyContent: "center" }}>
                      {Array.from({ length: Math.min(totalPages, isMobile ? 5 : 8) }, (_, i) => {
                        let pageNum;
                        if (totalPages <= (isMobile ? 5 : 8)) {
                          pageNum = i + 1;
                        } else if (currentPage <= (isMobile ? 3 : 4)) {
                          pageNum = i + 1;
                        } else if (currentPage >= totalPages - (isMobile ? 2 : 3)) {
                          pageNum = totalPages - (isMobile ? 4 : 7) + i;
                        } else {
                          pageNum = currentPage - (isMobile ? 2 : 3) + i;
                        }
                        if (pageNum < 1 || pageNum > totalPages) return null;
                        return (
                          <button
                            key={pageNum}
                            onClick={() => setCurrentPage(pageNum)}
                            style={{
                              width: isMobile ? "28px" : "32px",
                              height: isMobile ? "28px" : "32px",
                              background: currentPage === pageNum 
                                ? "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" 
                                : "#1a1a1a",
                              border: "1px solid " + (currentPage === pageNum ? "transparent" : "#333333"),
                              borderRadius: "6px",
                              cursor: "pointer",
                              color: "#ffffff",
                              fontSize: isMobile ? "10px" : "11px",
                              fontWeight: "500"
                            }}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                    </div>
                    
                    <button
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      style={{
                        padding: isMobile ? "6px 10px" : "6px 12px",
                        background: currentPage === totalPages ? "#1a1a1a" : "#222222",
                        border: "1px solid #333333",
                        borderRadius: "6px",
                        cursor: currentPage === totalPages ? "not-allowed" : "pointer",
                        color: currentPage === totalPages ? "#555555" : "#ffffff",
                        fontSize: isMobile ? "10px" : "11px",
                        display: "flex",
                        alignItems: "center",
                        gap: "3px"
                      }}
                    >
                      {!isMobile && "Next"}
                      <FiChevronRight size={12} />
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>

      {/* Modals */}
      {showEmailModal && (
        <EmailReplyModal
          email={selectedEmail.to}
          customerName={selectedEmail.name}
          subject={selectedEmail.subject}
          defaultMessage={selectedEmail.message}
          onClose={() => setShowEmailModal(false)}
          onSend={handleSendEmail}
          isMobile={isMobile}
        />
      )}

      {editingRow && (
        <Modal
          title="Edit Record"
          onClose={() => setEditingRow(null)}
          onSubmit={handleUpdate}
          isMobile={isMobile}
        >
          {Object.keys(editingRow).map(key => {
            if (key === 'id' || key === 'created_at' || key === 'updated_at') return null;
            const isImage = isImageField(key);
            
            return (
              <div key={key} style={{ marginBottom: "12px" }}>
                <label style={{ display: "block", marginBottom: "4px", fontSize: isMobile ? "10px" : "11px", color: "#888888", fontWeight: "500" }}>
                  {formatLabel(key)}
                </label>
                
                {isImage ? (
                  <div>
                    {editingRow[key] && (
                      <div style={{ marginBottom: "8px" }}>
                        {editingRow[key].startsWith('http') || editingRow[key].startsWith('/') || editingRow[key].startsWith('uploads/') ? (
                          <img src={editingRow[key]} alt={key} style={{ width: "50px", height: "50px", objectFit: "cover", borderRadius: "8px", border: "1px solid #333333" }} />
                        ) : (
                          <span style={{ fontSize: "32px" }}>{editingRow[key]}</span>
                        )}
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, false, key)}
                      style={{ width: "100%", padding: "6px", background: "#1a1a1a", border: "1px solid #333333", borderRadius: "6px", color: "#ffffff", fontSize: isMobile ? "11px" : "12px", marginBottom: "6px" }}
                    />
                    <input
                      type="text"
                      value={editingRow[key] || ''}
                      onChange={(e) => setEditingRow({ ...editingRow, [key]: e.target.value })}
                      placeholder="Or enter image URL / emoji"
                      style={{ width: "100%", padding: "8px 10px", background: "#1a1a1a", border: "1px solid #333333", borderRadius: "6px", fontSize: isMobile ? "11px" : "12px", color: "#ffffff", outline: "none" }}
                    />
                  </div>
                ) : (
                  <input
                    type="text"
                    value={editingRow[key] || ''}
                    onChange={(e) => setEditingRow({ ...editingRow, [key]: e.target.value })}
                    style={{ width: "100%", padding: "8px 10px", background: "#1a1a1a", border: "1px solid #333333", borderRadius: "6px", fontSize: isMobile ? "11px" : "12px", color: "#ffffff", outline: "none" }}
                  />
                )}
              </div>
            );
          })}
        </Modal>
      )}

      {addingNew && (
        <Modal
          title="Add New Record"
          onClose={() => setAddingNew(false)}
          onSubmit={handleCreate}
          isMobile={isMobile}
        >
          {Object.keys(newRecord).map(key => {
            const isImage = isImageField(key);
            
            return (
              <div key={key} style={{ marginBottom: "12px" }}>
                <label style={{ display: "block", marginBottom: "4px", fontSize: isMobile ? "10px" : "11px", color: "#888888", fontWeight: "500" }}>
                  {formatLabel(key)}
                </label>
                
                {isImage ? (
                  <div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, true, key)}
                      style={{ width: "100%", padding: "6px", background: "#1a1a1a", border: "1px solid #333333", borderRadius: "6px", color: "#ffffff", fontSize: isMobile ? "11px" : "12px", marginBottom: "6px" }}
                    />
                    <input
                      type="text"
                      value={newRecord[key] || ''}
                      onChange={(e) => setNewRecord({ ...newRecord, [key]: e.target.value })}
                      placeholder="Or enter image URL / emoji"
                      style={{ width: "100%", padding: "8px 10px", background: "#1a1a1a", border: "1px solid #333333", borderRadius: "6px", fontSize: isMobile ? "11px" : "12px", color: "#ffffff", outline: "none" }}
                    />
                  </div>
                ) : (
                  <input
                    type="text"
                    value={newRecord[key] || ''}
                    onChange={(e) => setNewRecord({ ...newRecord, [key]: e.target.value })}
                    style={{ width: "100%", padding: "8px 10px", background: "#1a1a1a", border: "1px solid #333333", borderRadius: "6px", fontSize: isMobile ? "11px" : "12px", color: "#ffffff", outline: "none" }}
                  />
                )}
              </div>
            );
          })}
        </Modal>
      )}

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        ::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        ::-webkit-scrollbar-track {
          background: #111111;
        }
        ::-webkit-scrollbar-thumb {
          background: #333333;
          border-radius: 3px;
        }
        /* Mobile scroll fix */
        @media (max-width: 768px) {
          div[style*="overflowX: auto"] {
            -webkit-overflow-scrolling: touch !important;
          }
        }
      `}</style>
    </div>
  );
};

// ==================== EMAIL REPLY MODAL ====================
const EmailReplyModal = ({ email, customerName, subject, defaultMessage, onClose, onSend, isMobile }: any) => {
  const [emailData, setEmailData] = useState({
    to: email,
    subject: subject,
    message: defaultMessage,
    name: customerName
  });
  const [sending, setSending] = useState(false);

  const handleSubmit = async () => {
    setSending(true);
    await onSend(emailData);
    setSending(false);
  };

  return (
    <div style={{
      position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
      background: "rgba(0, 0, 0, 0.8)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 2000,
      backdropFilter: "blur(8px)",
      padding: "16px"
    }} onClick={onClose}>
      <div style={{
        background: "#111111",
        padding: isMobile ? "16px" : "24px",
        borderRadius: "16px",
        width: isMobile ? "95%" : "500px",
        maxWidth: "100%",
        maxHeight: "85vh",
        overflowY: "auto",
        border: "1px solid #222222"
      }} onClick={(e) => e.stopPropagation()}>
        
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", paddingBottom: "12px", borderBottom: "1px solid #222222" }}>
          <div>
            <h3 style={{ margin: 0, fontSize: isMobile ? "16px" : "18px", fontWeight: "600", color: "#ffffff" }}>Reply to Email</h3>
            <p style={{ margin: "4px 0 0", color: "#666666", fontSize: isMobile ? "10px" : "11px" }}>Sending to {customerName}</p>
          </div>
          <button onClick={onClose} style={{ background: "#1a1a1a", border: "1px solid #333333", cursor: "pointer", color: "#888888", width: "28px", height: "28px", borderRadius: "6px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <FiX size={14} />
          </button>
        </div>

        <div style={{ marginBottom: "12px" }}>
          <label style={{ display: "block", marginBottom: "4px", fontSize: "10px", fontWeight: "500", color: "#888888" }}>To:</label>
          <div style={{ padding: "8px 10px", background: "#0a0a0a", borderRadius: "8px", fontSize: isMobile ? "11px" : "12px", color: "#ffffff", border: "1px solid #222222" }}>{email}</div>
        </div>

        <div style={{ marginBottom: "12px" }}>
          <label style={{ display: "block", marginBottom: "4px", fontSize: "10px", fontWeight: "500", color: "#888888" }}>Subject</label>
          <input type="text" value={emailData.subject} onChange={(e) => setEmailData({...emailData, subject: e.target.value})} style={{ width: "100%", padding: "8px 10px", background: "#1a1a1a", border: "1px solid #333333", borderRadius: "8px", fontSize: isMobile ? "11px" : "12px", color: "#ffffff", outline: "none" }} />
        </div>

        <div style={{ marginBottom: "16px" }}>
          <label style={{ display: "block", marginBottom: "4px", fontSize: "10px", fontWeight: "500", color: "#888888" }}>Message</label>
          <textarea rows={isMobile ? 5 : 6} value={emailData.message} onChange={(e) => setEmailData({...emailData, message: e.target.value})} style={{ width: "100%", padding: "8px 10px", background: "#1a1a1a", border: "1px solid #333333", borderRadius: "8px", fontSize: isMobile ? "11px" : "12px", color: "#ffffff", outline: "none", resize: "vertical", fontFamily: "inherit" }} />
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
          <button onClick={onClose} style={{ padding: isMobile ? "6px 14px" : "8px 20px", background: "#1a1a1a", border: "1px solid #333333", borderRadius: "8px", cursor: "pointer", fontSize: isMobile ? "11px" : "12px", color: "#888888" }}>Cancel</button>
          <button onClick={handleSubmit} disabled={sending} style={{ padding: isMobile ? "6px 20px" : "8px 28px", background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", color: "#ffffff", border: "none", borderRadius: "8px", cursor: sending ? "not-allowed" : "pointer", fontSize: isMobile ? "11px" : "12px", fontWeight: "500", display: "flex", alignItems: "center", gap: "6px", opacity: sending ? 0.7 : 1 }}>
            {sending ? <>⏳ Sending...</> : <><FiSend size={12} /> Send Reply</>}
          </button>
        </div>
      </div>
    </div>
  );
};

// ==================== MODAL COMPONENT ====================
const Modal = ({ title, children, onClose, onSubmit, isMobile }: any) => (
  <div style={{
    position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
    background: "rgba(0, 0, 0, 0.8)",
    display: "flex", alignItems: "center", justifyContent: "center",
    zIndex: 1000,
    backdropFilter: "blur(8px)",
    padding: "16px"
  }} onClick={onClose}>
    <div style={{
      background: "#111111",
      padding: isMobile ? "16px" : "24px",
      borderRadius: "16px",
      width: isMobile ? "95%" : "450px",
      maxWidth: "100%",
      maxHeight: "85vh",
      overflowY: "auto",
      border: "1px solid #222222"
    }} onClick={(e) => e.stopPropagation()}>
      <h3 style={{ margin: "0 0 16px", fontSize: isMobile ? "16px" : "18px", fontWeight: "600", color: "#ffffff", paddingBottom: "12px", borderBottom: "1px solid #222222" }}>{title}</h3>
      
      <div style={{ maxHeight: "50vh", overflowY: "auto", paddingRight: "6px" }}>
        {children}
      </div>
      
      <div style={{ marginTop: "16px", display: "flex", justifyContent: "flex-end", gap: "10px", paddingTop: "12px", borderTop: "1px solid #222222" }}>
        <button onClick={onClose} style={{ padding: isMobile ? "6px 14px" : "8px 20px", background: "#1a1a1a", border: "1px solid #333333", borderRadius: "8px", cursor: "pointer", fontSize: isMobile ? "11px" : "12px", color: "#888888" }}>Cancel</button>
        <button onClick={onSubmit} style={{ padding: isMobile ? "6px 20px" : "8px 24px", background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", color: "#ffffff", border: "none", borderRadius: "8px", cursor: "pointer", fontSize: isMobile ? "11px" : "12px", fontWeight: "500" }}>Save</button>
      </div>
    </div>
  </div>
);