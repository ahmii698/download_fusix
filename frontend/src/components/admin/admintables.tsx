// src/components/admin/AdminTables.tsx (Updated - Fully Responsive)
import { useEffect, useState } from "react";

interface Props {
  table: string;
}

interface Record {
  id: number;
  [key: string]: any;
}

export default function AdminTables({ table }: Props) {
  const [data, setData] = useState<Record[]>([]);
  const [editingRow, setEditingRow] = useState<Record | null>(null);
  const [addingNew, setAddingNew] = useState<boolean>(false);
  const [newRecord, setNewRecord] = useState<Partial<Record>>({});
  const [loading, setLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;
  const [uploadingImage, setUploadingImage] = useState<{field: string, isNew: boolean} | null>(null);
  const [isMobile, setIsMobile] = useState<boolean>(false);

  // Email Modal States
  const [showEmailModal, setShowEmailModal] = useState<boolean>(false);
  const [selectedEmailRecord, setSelectedEmailRecord] = useState<Record | null>(null);
  const [emailData, setEmailData] = useState({
    subject: '',
    message: '',
    status: ''
  });
  const [sendingEmail, setSendingEmail] = useState<boolean>(false);

  // Check mobile screen
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // ✅ API URL
  const API_URL = 'http://localhost:8000/api';
  const getToken = () => localStorage.getItem('adminToken');

  const loadData = async (): Promise<void> => {
    setLoading(true);
    
    try {
      const token = getToken();
      const response = await fetch(`${API_URL}/admin/${table}`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const result = await response.json();
      setData(result.data || result || []);
    } catch (error: any) {
      showNotification("Failed to load data!", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [table]);

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // ✅ IMAGE UPLOAD FUNCTION
  const uploadImage = async (file: File): Promise<string | null> => {
    const formData = new FormData();
    formData.append('image', file);
    
    try {
      const token = getToken();
      const response = await fetch(`${API_URL}/upload.php`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });
      
      const result = await response.json();
      if (result.success) {
        return result.url;
      }
      return null;
    } catch (error) {
      console.error('Upload error:', error);
      return null;
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: string, isNew: boolean = false) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setUploadingImage({ field, isNew });
    
    const imageUrl = await uploadImage(file);
    
    if (imageUrl) {
      if (isNew) {
        setNewRecord({
          ...newRecord,
          [field]: imageUrl
        });
      } else if (editingRow) {
        setEditingRow({
          ...editingRow,
          [field]: imageUrl
        });
      }
      showNotification("Image uploaded successfully!", "success");
    } else {
      showNotification("Image upload failed!", "error");
    }
    
    setUploadingImage(null);
  };

  const remove = async (id: number): Promise<void> => {
    if (!window.confirm("Are you sure you want to delete this record?")) return;
    
    try {
      const token = getToken();
      await fetch(`${API_URL}/admin/${table}/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      await loadData();
      showNotification("Record deleted successfully!", "success");
    } catch (error: any) {
      showNotification("Delete failed!", "error");
    }
  };

  const handleUpdate = async (): Promise<void> => {
    if (!editingRow) return;
    
    try {
      const token = getToken();
      await fetch(`${API_URL}/admin/${table}/${editingRow.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(editingRow)
      });
      
      setEditingRow(null);
      await loadData();
      showNotification("Record updated successfully!", "success");
    } catch (error: any) {
      showNotification("Update failed!", "error");
    }
  };

  const handleCreate = async (): Promise<void> => {
    try {
      const token = getToken();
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
      await loadData();
      showNotification("Record created successfully!", "success");
    } catch (error: any) {
      showNotification("Create failed!", "error");
    }
  };

  const handleInputChange = (key: string, value: string, isNew: boolean = false): void => {
    if (isNew) {
      setNewRecord({
        ...newRecord,
        [key]: value
      });
    } else if (editingRow) {
      setEditingRow({
        ...editingRow,
        [key]: value
      });
    }
  };

  // Email Send Function
  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmailRecord) return;
    
    setSendingEmail(true);
    
    try {
      const customerEmail = selectedEmailRecord.email || selectedEmailRecord.customer_email;
      const customerName = selectedEmailRecord.full_name || selectedEmailRecord.name || selectedEmailRecord.customer_name || 'Customer';
      
      const emailPayload = {
        name: customerName,
        email: customerEmail,
        message: emailData.message,
        subject: emailData.subject
      };
      
      const response = await fetch(`${API_URL}/send-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(emailPayload)
      });
      
      const result = await response.json();
      
      if (result.success) {
        showNotification(`✅ Email sent successfully to ${customerEmail}`, "success");
        
        if (emailData.status && emailData.status !== selectedEmailRecord.status) {
          try {
            const token = getToken();
            await fetch(`${API_URL}/admin/${table}/${selectedEmailRecord.id}`, {
              method: 'PUT',
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({ ...selectedEmailRecord, status: emailData.status })
            });
            await loadData();
          } catch (error) {
            console.error('Status update failed:', error);
          }
        }
        
        setShowEmailModal(false);
        setSelectedEmailRecord(null);
        setEmailData({ subject: '', message: '', status: '' });
      } else {
        showNotification(`❌ Failed: ${result.error || 'Unknown error'}`, "error");
      }
    } catch (error: any) {
      console.error('Email send error:', error);
      showNotification(`❌ Failed to send email: ${error.message}`, "error");
    } finally {
      setSendingEmail(false);
    }
  };

  const openEmailModal = (record: Record) => {
    setSelectedEmailRecord(record);
    
    let subject = '';
    let status = record.status || 'pending';
    
    const customerName = record.full_name || record.name || record.customer_name || 'Customer';
    
    if (table === 'appointments') {
      subject = `Regarding your appointment on ${record.appointment_date || 'scheduled date'}`;
    } else if (table === 'plan_purchases') {
      const planName = record.plan_name || record.plan || 'selected plan';
      subject = `Regarding your ${planName} plan purchase inquiry`;
    } else {
      subject = `Regarding your inquiry`;
    }
    
    setEmailData({
      subject: subject,
      message: `Dear ${customerName},\n\n`,
      status: status
    });
    setShowEmailModal(true);
  };

  const formatKey = (key: string): string => {
    return key
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const getColumnType = (key: string, value: any): string => {
    if (key.includes('image') || key.includes('img') || key.includes('photo') || key.includes('icon')) return 'image';
    if (key.includes('date') || key.includes('created_at') || key.includes('updated_at')) return 'datetime-local';
    if (key.includes('email')) return 'email';
    if (key.includes('password')) return 'password';
    if (key.includes('url') || key.includes('link')) return 'url';
    if (key.includes('phone') || key.includes('mobile')) return 'tel';
    if (key.includes('order') || key.includes('sort')) return 'number';
    if (typeof value === 'number') return 'number';
    return 'text';
  };

  const filteredData = data.filter(row => {
    if (!searchTerm) return true;
    return Object.values(row).some(val => 
      String(val).toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const totalPages = Math.ceil(filteredData.length / rowsPerPage);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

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

  const bulkDelete = async () => {
    if (selectedRows.length === 0) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedRows.length} records?`)) return;
    
    try {
      const token = getToken();
      await Promise.all(selectedRows.map(id => 
        fetch(`${API_URL}/admin/${table}/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ));
      
      setSelectedRows([]);
      await loadData();
      showNotification(`${selectedRows.length} records deleted successfully!`, "success");
    } catch (error: any) {
      showNotification("Bulk delete failed!", "error");
    }
  };

  const hasEmailField = (row: Record): boolean => {
    return !!(row.email || row.customer_email);
  };

  const getCustomerName = (row: Record): string => {
    return row.full_name || row.name || row.customer_name || row.customer || 'Customer';
  };

  const getCustomerEmail = (row: Record): string => {
    return row.email || row.customer_email || '';
  };

  const isEmailTable = (): boolean => {
    return table === 'appointments' || table === 'plan_purchases';
  };

  // Get all columns for table
  const getAllColumns = (row: Record) => {
    return Object.keys(row).filter(key => key !== 'id');
  };

  return (
    <div style={{ position: "relative" }}>
      {/* Notification Toast - Responsive */}
      {notification && (
        <div style={{
          position: "fixed",
          top: isMobile ? "16px" : "24px",
          right: isMobile ? "16px" : "24px",
          padding: isMobile ? "10px 20px" : "12px 24px",
          background: notification.type === 'success' 
            ? 'linear-gradient(135deg, #10b981, #059669)' 
            : 'linear-gradient(135deg, #ef4444, #dc2626)',
          color: 'white',
          borderRadius: isMobile ? "40px" : "50px",
          boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
          zIndex: 2000,
          animation: 'slideIn 0.3s ease',
          fontSize: isMobile ? "12px" : "14px",
          fontWeight: "500",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          maxWidth: isMobile ? "90%" : "auto"
        }}>
          <span>{notification.type === 'success' ? '✅' : '❌'}</span>
          {notification.message}
        </div>
      )}

      {/* Email Modal - Responsive */}
      {isEmailTable() && showEmailModal && selectedEmailRecord && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            background: "rgba(0,0,0,0.6)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
            backdropFilter: "blur(8px)",
            padding: isMobile ? "16px" : "0"
          }}
          onClick={() => setShowEmailModal(false)}
        >
          <div
            style={{
              background: "white",
              padding: isMobile ? "20px" : "32px",
              width: isMobile ? "95%" : "600px",
              maxHeight: "85vh",
              overflowY: "auto",
              borderRadius: isMobile ? "20px" : "24px",
              boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)",
              animation: "slideUp 0.3s ease"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: isMobile ? "16px" : "24px",
              flexWrap: "wrap",
              gap: "12px"
            }}>
              <h3 style={{ margin: 0, color: "#0f172a", fontSize: isMobile ? "18px" : "22px", fontWeight: "600" }}>
                📧 Send Email to {getCustomerName(selectedEmailRecord)}
              </h3>
              <button
                onClick={() => setShowEmailModal(false)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: isMobile ? "20px" : "24px",
                  cursor: "pointer",
                  color: "#64748b",
                  width: isMobile ? "32px" : "36px",
                  height: isMobile ? "32px" : "36px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "8px"
                }}
              >
                ✕
              </button>
            </div>

            {/* Customer Info - Responsive */}
            <div style={{
              background: "#f8fafc",
              padding: isMobile ? "12px" : "16px",
              borderRadius: isMobile ? "10px" : "12px",
              marginBottom: isMobile ? "16px" : "24px",
              border: "1px solid #e2e8f0"
            }}>
              <p style={{ margin: "0 0 6px 0", fontSize: isMobile ? "12px" : "14px", wordBreak: "break-all" }}>
                <strong>📧 Email:</strong> {getCustomerEmail(selectedEmailRecord)}
              </p>
              <p style={{ margin: "0 0 6px 0", fontSize: isMobile ? "12px" : "14px" }}>
                <strong>📞 Phone:</strong> {selectedEmailRecord.phone || selectedEmailRecord.customer_phone || '-'}
              </p>
              {table === 'appointments' && (
                <p style={{ margin: "0", fontSize: isMobile ? "12px" : "14px" }}>
                  <strong>📅 Appointment:</strong> {selectedEmailRecord.appointment_date} at {selectedEmailRecord.appointment_time}
                </p>
              )}
              {table === 'plan_purchases' && (
                <p style={{ margin: "0", fontSize: isMobile ? "12px" : "14px" }}>
                  <strong>💰 Plan:</strong> {selectedEmailRecord.plan_name || selectedEmailRecord.plan || 'N/A'}
                </p>
              )}
            </div>

            <form onSubmit={handleSendEmail}>
              <div style={{ marginBottom: isMobile ? "16px" : "20px" }}>
                <label style={{ display: "block", marginBottom: "6px", color: "#475569", fontWeight: "500", fontSize: isMobile ? "12px" : "14px" }}>
                  Subject *
                </label>
                <input
                  type="text"
                  value={emailData.subject}
                  onChange={(e) => setEmailData({...emailData, subject: e.target.value})}
                  style={{
                    width: "100%",
                    padding: isMobile ? "10px" : "12px",
                    border: "1px solid #e2e8f0",
                    borderRadius: isMobile ? "10px" : "12px",
                    fontSize: isMobile ? "13px" : "14px",
                    outline: "none"
                  }}
                  required
                />
              </div>

              <div style={{ marginBottom: isMobile ? "16px" : "20px" }}>
                <label style={{ display: "block", marginBottom: "6px", color: "#475569", fontWeight: "500", fontSize: isMobile ? "12px" : "14px" }}>
                  Message *
                </label>
                <textarea
                  value={emailData.message}
                  onChange={(e) => setEmailData({...emailData, message: e.target.value})}
                  rows={isMobile ? 6 : 8}
                  style={{
                    width: "100%",
                    padding: isMobile ? "10px" : "12px",
                    border: "1px solid #e2e8f0",
                    borderRadius: isMobile ? "10px" : "12px",
                    fontSize: isMobile ? "13px" : "14px",
                    outline: "none",
                    fontFamily: "inherit",
                    resize: "vertical"
                  }}
                  required
                  placeholder="Type your response here..."
                />
              </div>

              <div style={{ marginBottom: isMobile ? "16px" : "24px" }}>
                <label style={{ display: "block", marginBottom: "6px", color: "#475569", fontWeight: "500", fontSize: isMobile ? "12px" : "14px" }}>
                  Update Status (Optional)
                </label>
                <select
                  value={emailData.status}
                  onChange={(e) => setEmailData({...emailData, status: e.target.value})}
                  style={{
                    width: "100%",
                    padding: isMobile ? "10px" : "12px",
                    border: "1px solid #e2e8f0",
                    borderRadius: isMobile ? "10px" : "12px",
                    fontSize: isMobile ? "13px" : "14px",
                    outline: "none",
                    backgroundColor: "white"
                  }}
                >
                  <option value="">Keep Current Status</option>
                  {table === 'appointments' ? (
                    <>
                      <option value="confirmed">✅ Confirmed</option>
                      <option value="pending">⏳ Pending</option>
                      <option value="cancelled">❌ Cancelled</option>
                      <option value="completed">✔️ Completed</option>
                    </>
                  ) : (
                    <>
                      <option value="processing">⏳ Processing</option>
                      <option value="completed">✅ Completed</option>
                      <option value="cancelled">❌ Cancelled</option>
                    </>
                  )}
                </select>
              </div>

              <div style={{ marginTop: isMobile ? "24px" : "32px", display: "flex", justifyContent: "flex-end", gap: "10px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={() => setShowEmailModal(false)}
                  style={{
                    padding: isMobile ? "8px 20px" : "10px 24px",
                    background: "white",
                    color: "#475569",
                    border: "1px solid #e2e8f0",
                    borderRadius: isMobile ? "10px" : "12px",
                    cursor: "pointer",
                    fontSize: isMobile ? "12px" : "14px",
                    fontWeight: "500"
                  }}
                  disabled={sendingEmail}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sendingEmail}
                  style={{
                    padding: isMobile ? "8px 24px" : "10px 32px",
                    background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
                    color: "white",
                    border: "none",
                    borderRadius: isMobile ? "10px" : "12px",
                    cursor: sendingEmail ? "not-allowed" : "pointer",
                    fontSize: isMobile ? "12px" : "14px",
                    fontWeight: "600",
                    opacity: sendingEmail ? 0.6 : 1
                  }}
                >
                  {sendingEmail ? '📧 Sending...' : '📧 Send Email'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Header - Responsive */}
      <div style={{
        background: 'white',
        borderRadius: isMobile ? '12px' : '16px',
        padding: isMobile ? '12px' : '20px',
        marginBottom: isMobile ? '16px' : '24px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.02)',
        display: 'flex',
        flexDirection: isMobile ? 'column' : 'row',
        justifyContent: 'space-between',
        alignItems: isMobile ? 'stretch' : 'center',
        gap: isMobile ? '12px' : '16px'
      }}>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap', flex: 1 }}>
          <div style={{ position: 'relative', flex: isMobile ? 1 : 'auto' }}>
            <input
              type="text"
              placeholder="Search records..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: isMobile ? '100%' : '280px',
                padding: isMobile ? "10px 12px 10px 40px" : "10px 16px 10px 44px",
                border: '1px solid #e2e8f0',
                borderRadius: isMobile ? '10px' : '12px',
                fontSize: isMobile ? '12px' : '14px',
                outline: 'none'
              }}
            />
            <span style={{
              position: 'absolute',
              left: isMobile ? '12px' : '16px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#94a3b8',
              fontSize: isMobile ? '14px' : '16px'
            }}>🔍</span>
          </div>

          <button
            onClick={loadData}
            style={{
              padding: isMobile ? "8px 16px" : "10px 20px",
              background: 'white',
              border: '1px solid #e2e8f0',
              borderRadius: isMobile ? '8px' : '10px',
              cursor: 'pointer',
              fontSize: isMobile ? '12px' : '13px',
              fontWeight: '500',
              color: '#475569',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              whiteSpace: 'nowrap'
            }}
          >
            🔄 {isMobile ? "" : "Refresh"}
          </button>

          {selectedRows.length > 0 && (
            <button
              onClick={bulkDelete}
              style={{
                padding: isMobile ? "8px 16px" : "10px 20px",
                background: '#ef4444',
                color: 'white',
                border: 'none',
                borderRadius: isMobile ? '8px' : '10px',
                cursor: 'pointer',
                fontSize: isMobile ? '12px' : '13px',
                fontWeight: '500',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                whiteSpace: 'nowrap'
              }}
            >
              🗑️ Delete ({selectedRows.length})
            </button>
          )}
        </div>

        <button
          onClick={() => {
            setAddingNew(true);
            if (data[0]) {
              const emptyRecord: Partial<Record> = {};
              Object.keys(data[0]).forEach(key => {
                if (key !== 'id' && key !== 'created_at' && key !== 'updated_at') {
                  emptyRecord[key] = '';
                }
              });
              setNewRecord(emptyRecord);
            }
          }}
          style={{
            padding: isMobile ? "10px 20px" : "12px 28px",
            background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
            color: 'white',
            border: 'none',
            borderRadius: isMobile ? '10px' : '12px',
            cursor: 'pointer',
            fontSize: isMobile ? '13px' : '14px',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            whiteSpace: 'nowrap'
          }}
        >
          <span style={{ fontSize: isMobile ? '16px' : '18px' }}>+</span> {isMobile ? "Add" : "Add New Record"}
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div style={{ 
          textAlign: "center", 
          padding: isMobile ? "40px" : "60px",
          background: 'white',
          borderRadius: isMobile ? '12px' : '16px'
        }}>
          <div style={{
            display: "inline-block",
            width: isMobile ? "32px" : "40px",
            height: isMobile ? "32px" : "40px",
            border: "2px solid #e2e8f0",
            borderTop: "2px solid #3b82f6",
            borderRadius: "50%",
            animation: "spin 1s linear infinite"
          }} />
          <p style={{ marginTop: "12px", color: "#64748b", fontSize: isMobile ? "12px" : "14px" }}>Loading data...</p>
        </div>
      )}

      {/* Table - Fully Responsive with Horizontal Scroll */}
      {!loading && (
        <div style={{
          background: 'white',
          borderRadius: isMobile ? '12px' : '16px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.02)',
          overflow: 'hidden'
        }}>
          {filteredData.length === 0 ? (
            <div style={{
              textAlign: "center",
              padding: isMobile ? "60px 20px" : "80px 20px",
              color: "#64748b"
            }}>
              <div style={{ fontSize: isMobile ? "48px" : "64px", marginBottom: "16px" }}>📭</div>
              <h3 style={{ color: "#1e293b", marginBottom: "8px", fontSize: isMobile ? "18px" : "20px" }}>No Records Found</h3>
              <p style={{ marginBottom: "20px", fontSize: isMobile ? "13px" : "14px" }}>
                {searchTerm ? "No matching records found." : "This table is empty."}
              </p>
              <button
                onClick={() => setAddingNew(true)}
                style={{
                  padding: isMobile ? "8px 20px" : "10px 28px",
                  background: "#3b82f6",
                  color: "white",
                  border: "none",
                  borderRadius: isMobile ? "8px" : "10px",
                  cursor: "pointer",
                  fontSize: isMobile ? "12px" : "13px"
                }}
              >
                + Add Your First Record
              </button>
            </div>
          ) : (
            <>
              {/* Table with Horizontal Scroll for Mobile */}
              <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", minWidth: isMobile ? "800px" : "auto" }}>
                  <thead>
                    <tr style={{ background: "#f8fafc", borderBottom: "2px solid #e2e8f0" }}>
                      <th style={{ padding: isMobile ? "12px 8px" : "14px 16px", width: "36px" }}>
                        <input
                          type="checkbox"
                          checked={selectedRows.length === paginatedData.length && paginatedData.length > 0}
                          onChange={toggleAllRows}
                          style={{ width: "16px", height: "16px", cursor: "pointer" }}
                        />
                      </th>
                      {data[0] && getAllColumns(data[0]).map((key) => (
                        <th 
                          key={key}
                          style={{ 
                            padding: isMobile ? "12px 8px" : "14px 16px",
                            textAlign: "left",
                            color: "#475569",
                            fontWeight: "600",
                            fontSize: isMobile ? "10px" : "12px",
                            textTransform: "uppercase",
                            letterSpacing: "0.5px",
                            whiteSpace: "nowrap"
                          }}
                        >
                          {formatKey(key)}
                        </th>
                      ))}
                      <th style={{ 
                        padding: isMobile ? "12px 8px" : "14px 16px",
                        textAlign: "center",
                        color: "#475569",
                        fontWeight: "600",
                        fontSize: isMobile ? "10px" : "12px",
                        textTransform: "uppercase",
                        letterSpacing: "0.5px",
                        width: isMobile ? "180px" : "220px",
                        whiteSpace: "nowrap"
                      }}>
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedData.map((row, index) => (
                      <tr 
                        key={row.id}
                        style={{ 
                          borderBottom: "1px solid #e2e8f0",
                          background: selectedRows.includes(row.id) 
                            ? '#eff6ff' 
                            : (index % 2 === 0 ? "white" : "#fafbfc")
                        }}
                      >
                        <td style={{ padding: isMobile ? "12px 8px" : "14px 16px", textAlign: "center" }}>
                          <input
                            type="checkbox"
                            checked={selectedRows.includes(row.id)}
                            onChange={() => toggleRowSelection(row.id)}
                            style={{ width: "16px", height: "16px", cursor: "pointer" }}
                          />
                        </td>
                        {getAllColumns(row).map((key) => {
                          const val = row[key];
                          const isImage = key.includes('image') || key.includes('img') || key.includes('photo') || key.includes('icon');
                          
                          return (
                            <td 
                              key={key}
                              style={{ 
                                padding: isMobile ? "12px 8px" : "14px 16px",
                                color: "#1e293b",
                                fontSize: isMobile ? "11px" : "13px",
                                maxWidth: isMobile ? "150px" : "250px",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap"
                              }}
                            >
                              {isImage && val ? (
                                val.startsWith('http') || val.startsWith('/') ? (
                                  <img 
                                    src={val} 
                                    alt={key}
                                    style={{
                                      width: isMobile ? "32px" : "40px",
                                      height: isMobile ? "32px" : "40px",
                                      objectFit: "cover",
                                      borderRadius: "6px",
                                      border: "1px solid #e2e8f0"
                                    }}
                                  />
                                ) : (
                                  <span style={{ fontSize: isMobile ? "24px" : "28px" }}>{val}</span>
                                )
                              ) : (
                                <span title={String(val)}>
                                  {val !== null && val !== undefined 
                                    ? (typeof val === 'boolean' 
                                      ? (val ? '✓' : '✗') 
                                      : String(val).substring(0, isMobile ? 25 : 50))
                                    : '-'}
                                  {String(val).length > (isMobile ? 25 : 50) && '...'}
                                </span>
                              )}
                            </td>
                          );
                        })}

                        <td style={{ padding: isMobile ? "12px 8px" : "14px 16px", textAlign: "center" }}>
                          <div style={{ display: "flex", gap: isMobile ? "6px" : "8px", justifyContent: "center", flexWrap: "wrap" }}>
                            {hasEmailField(row) && (
                              <button
                                onClick={() => openEmailModal(row)}
                                style={{
                                  padding: isMobile ? "6px 10px" : "8px 14px",
                                  background: "#8b5cf6",
                                  color: "white",
                                  border: "none",
                                  borderRadius: isMobile ? "6px" : "8px",
                                  cursor: "pointer",
                                  fontSize: isMobile ? "10px" : "12px",
                                  fontWeight: "500",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "4px",
                                  whiteSpace: "nowrap"
                                }}
                              >
                                📧 {isMobile ? "" : "Email"}
                              </button>
                            )}
                            <button
                              onClick={() => setEditingRow(row)}
                              style={{
                                padding: isMobile ? "6px 10px" : "8px 14px",
                                background: "#3b82f6",
                                color: "white",
                                border: "none",
                                borderRadius: isMobile ? "6px" : "8px",
                                cursor: "pointer",
                                fontSize: isMobile ? "10px" : "12px",
                                fontWeight: "500",
                                display: "flex",
                                alignItems: "center",
                                gap: "4px",
                                whiteSpace: "nowrap"
                              }}
                            >
                              ✏️ {isMobile ? "" : "Edit"}
                            </button>
                            <button
                              onClick={() => remove(row.id)}
                              style={{
                                padding: isMobile ? "6px 10px" : "8px 14px",
                                background: "#ef4444",
                                color: "white",
                                border: "none",
                                borderRadius: isMobile ? "6px" : "8px",
                                cursor: "pointer",
                                fontSize: isMobile ? "10px" : "12px",
                                fontWeight: "500",
                                display: "flex",
                                alignItems: "center",
                                gap: "4px",
                                whiteSpace: "nowrap"
                              }}
                            >
                              🗑️ {isMobile ? "" : "Delete"}
                            </button>
                          </div>
                         </td>
                       </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination - Responsive */}
              {totalPages > 1 && (
                <div style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: isMobile ? "6px" : "8px",
                  padding: isMobile ? "16px" : "20px",
                  borderTop: "1px solid #e2e8f0",
                  flexWrap: "wrap"
                }}>
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    style={{
                      padding: isMobile ? "6px 12px" : "8px 16px",
                      background: currentPage === 1 ? "#f1f5f9" : "white",
                      border: "1px solid #e2e8f0",
                      borderRadius: isMobile ? "6px" : "8px",
                      cursor: currentPage === 1 ? "not-allowed" : "pointer",
                      color: currentPage === 1 ? "#94a3b8" : "#0f172a",
                      fontSize: isMobile ? "11px" : "13px"
                    }}
                  >
                    ◀ {!isMobile && "Prev"}
                  </button>
                  <span style={{ padding: "0 8px", color: "#475569", fontSize: isMobile ? "12px" : "14px" }}>
                    {currentPage} / {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    style={{
                      padding: isMobile ? "6px 12px" : "8px 16px",
                      background: currentPage === totalPages ? "#f1f5f9" : "white",
                      border: "1px solid #e2e8f0",
                      borderRadius: isMobile ? "6px" : "8px",
                      cursor: currentPage === totalPages ? "not-allowed" : "pointer",
                      color: currentPage === totalPages ? "#94a3b8" : "#0f172a",
                      fontSize: isMobile ? "11px" : "13px"
                    }}
                  >
                    {!isMobile && "Next"} ▶
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Edit Modal with Image Upload - Responsive */}
      {editingRow && (
        <ResponsiveModal
          title="Edit Record"
          onClose={() => setEditingRow(null)}
          onSubmit={handleUpdate}
          submitText="Update Changes"
          isMobile={isMobile}
        >
          {Object.keys(editingRow).map((key) => {
            if (key === "id" || key === "created_at" || key === "updated_at") return null;
            const isImage = key.includes('image') || key.includes('img') || key.includes('photo') || key.includes('icon');

            return (
              <ResponsiveFormField
                key={key}
                label={formatKey(key)}
                type={getColumnType(key, editingRow[key])}
                value={editingRow[key]}
                onChange={(value) => handleInputChange(key, value, false)}
                isImage={isImage}
                onImageUpload={() => {
                  const input = document.createElement('input');
                  input.type = 'file';
                  input.accept = 'image/*';
                  input.onchange = async (e) => {
                    const target = e.target as HTMLInputElement;
                    const file = target.files?.[0];
                    if (file) {
                      const url = await uploadImage(file);
                      if (url) {
                        handleInputChange(key, url, false);
                      }
                    }
                  };
                  input.click();
                }}
                uploading={uploadingImage?.field === key && !uploadingImage?.isNew}
                isMobile={isMobile}
              />
            );
          })}
        </ResponsiveModal>
      )}

      {/* Add New Modal with Image Upload - Responsive */}
      {addingNew && (
        <ResponsiveModal
          title={`Add New ${formatKey(table)} Record`}
          onClose={() => {
            setAddingNew(false);
            setNewRecord({});
          }}
          onSubmit={handleCreate}
          submitText="Create Record"
          isMobile={isMobile}
        >
          {Object.keys(newRecord).map((key) => {
            const isImage = key.includes('image') || key.includes('img') || key.includes('photo') || key.includes('icon');
            
            return (
              <ResponsiveFormField
                key={key}
                label={formatKey(key)}
                type={getColumnType(key, newRecord[key])}
                value={newRecord[key]}
                onChange={(value) => handleInputChange(key, value, true)}
                isImage={isImage}
                onImageUpload={() => {
                  const input = document.createElement('input');
                  input.type = 'file';
                  input.accept = 'image/*';
                  input.onchange = async (e) => {
                    const target = e.target as HTMLInputElement;
                    const file = target.files?.[0];
                    if (file) {
                      const url = await uploadImage(file);
                      if (url) {
                        handleInputChange(key, url, true);
                      }
                    }
                  };
                  input.click();
                }}
                uploading={uploadingImage?.field === key && uploadingImage?.isNew}
                isMobile={isMobile}
              />
            );
          })}
        </ResponsiveModal>
      )}

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideUp {
          from { transform: translateY(30px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @media (max-width: 768px) {
          ::-webkit-scrollbar {
            width: 4px;
            height: 4px;
          }
        }
      `}</style>
    </div>
  );
}

// ==================== RESPONSIVE MODAL COMPONENT ====================
const ResponsiveModal = ({ title, children, onClose, onSubmit, submitText, isMobile }: any) => (
  <div
    style={{
      position: "fixed",
      top: 0,
      left: 0,
      width: "100%",
      height: "100%",
      background: "rgba(0,0,0,0.5)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 1000,
      backdropFilter: "blur(8px)",
      padding: isMobile ? "16px" : "0"
    }}
    onClick={onClose}
  >
    <div
      style={{
        background: "white",
        padding: isMobile ? "20px" : "28px",
        width: isMobile ? "95%" : "520px",
        maxHeight: "85vh",
        overflowY: "auto",
        borderRadius: isMobile ? "20px" : "24px",
        boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)",
        animation: "slideUp 0.3s ease"
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: isMobile ? "16px" : "20px",
        flexWrap: "wrap",
        gap: "12px"
      }}>
        <h3 style={{ margin: 0, color: "#0f172a", fontSize: isMobile ? "18px" : "20px", fontWeight: "600" }}>
          {title}
        </h3>
        <button
          onClick={onClose}
          style={{
            background: "none",
            border: "none",
            fontSize: isMobile ? "20px" : "22px",
            cursor: "pointer",
            color: "#64748b",
            width: isMobile ? "32px" : "36px",
            height: isMobile ? "32px" : "36px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "8px"
          }}
        >
          ✕
        </button>
      </div>

      {children}

      <div style={{ marginTop: isMobile ? "24px" : "28px", display: "flex", justifyContent: "flex-end", gap: "10px", flexWrap: "wrap" }}>
        <button
          onClick={onClose}
          style={{
            padding: isMobile ? "8px 20px" : "10px 24px",
            background: "white",
            color: "#475569",
            border: "1px solid #e2e8f0",
            borderRadius: isMobile ? "10px" : "12px",
            cursor: "pointer",
            fontSize: isMobile ? "12px" : "13px",
            fontWeight: "500"
          }}
        >
          Cancel
        </button>
        <button
          onClick={onSubmit}
          style={{
            padding: isMobile ? "8px 24px" : "10px 32px",
            background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
            color: "white",
            border: "none",
            borderRadius: isMobile ? "10px" : "12px",
            cursor: "pointer",
            fontSize: isMobile ? "12px" : "13px",
            fontWeight: "600"
          }}
        >
          {submitText}
        </button>
      </div>
    </div>
  </div>
);

// ==================== RESPONSIVE FORM FIELD COMPONENT ====================
const ResponsiveFormField = ({ label, type, value, onChange, isImage, onImageUpload, uploading, isMobile }: any) => (
  <div style={{ marginBottom: isMobile ? "16px" : "18px" }}>
    <label style={{ 
      display: "block", 
      marginBottom: "6px",
      color: "#475569",
      fontWeight: "500",
      fontSize: isMobile ? "12px" : "13px"
    }}>
      {label}
    </label>

    {isImage ? (
      <div>
        {value && (
          <div style={{ marginBottom: "10px" }}>
            {value.startsWith('http') || value.startsWith('/') ? (
              <img 
                src={value} 
                alt={label}
                style={{
                  width: isMobile ? "60px" : "70px",
                  height: isMobile ? "60px" : "70px",
                  objectFit: "cover",
                  borderRadius: "10px",
                  border: "2px solid #e2e8f0"
                }}
              />
            ) : (
              <span style={{ fontSize: isMobile ? "40px" : "44px" }}>{value}</span>
            )}
          </div>
        )}
        <button
          type="button"
          onClick={() => onImageUpload()}
          disabled={uploading}
          style={{
            padding: isMobile ? "8px 16px" : "8px 20px",
            background: "#f1f5f9",
            border: "1px solid #e2e8f0",
            borderRadius: isMobile ? "8px" : "10px",
            cursor: uploading ? "not-allowed" : "pointer",
            fontSize: isMobile ? "11px" : "12px",
            fontWeight: "500",
            color: "#475569",
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            marginBottom: "8px"
          }}
        >
          {uploading ? '⏳ Uploading...' : (value ? '🖼️ Change' : '📤 Upload')}
        </button>
        <input
          type="text"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Or enter image URL"
          style={{
            width: "100%",
            padding: isMobile ? "8px" : "10px",
            border: "1px solid #e2e8f0",
            borderRadius: isMobile ? "8px" : "10px",
            fontSize: isMobile ? "12px" : "13px",
            outline: "none"
          }}
        />
      </div>
    ) : type === 'boolean' ? (
      <select
        value={value ? "true" : "false"}
        onChange={(e) => onChange(e.target.value === "true")}
        style={{
          width: "100%",
          padding: isMobile ? "10px" : "12px",
          border: "1px solid #e2e8f0",
          borderRadius: isMobile ? "10px" : "12px",
          fontSize: isMobile ? "13px" : "14px",
          outline: "none",
          backgroundColor: "white"
        }}
      >
        <option value="true">True</option>
        <option value="false">False</option>
      </select>
    ) : type === 'textarea' ? (
      <textarea
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        rows={isMobile ? 3 : 4}
        style={{
          width: "100%",
          padding: isMobile ? "10px" : "12px",
          border: "1px solid #e2e8f0",
          borderRadius: isMobile ? "10px" : "12px",
          fontSize: isMobile ? "13px" : "14px",
          outline: "none",
          fontFamily: "inherit",
          resize: "vertical"
        }}
      />
    ) : (
      <input
        type={type}
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        style={{
          width: "100%",
          padding: isMobile ? "10px" : "12px",
          border: "1px solid #e2e8f0",
          borderRadius: isMobile ? "10px" : "12px",
          fontSize: isMobile ? "13px" : "14px",
          outline: "none"
        }}
      />
    )}
  </div>
);