import { useEffect, useMemo, useState } from "react";
import { getErrorMessage, http } from "../../api/http";
import { useAuth } from "../../context/AuthContext";

export const ChatPage = () => {
  const { user } = useAuth();
  const [admins, setAdmins] = useState([]);
  const [selectedAdminId, setSelectedAdminId] = useState("");
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const selectedAdmin = useMemo(
    () => admins.find((admin) => admin._id === selectedAdminId),
    [admins, selectedAdminId]
  );

  useEffect(() => {
    const loadAdmins = async () => {
      try {
        const { data } = await http.get("/api/users/admins");
        setAdmins(data.data);
        if (data.data[0]) setSelectedAdminId(data.data[0]._id);
      } catch (err) {
        setError(getErrorMessage(err));
      }
    };
    loadAdmins();
  }, []);

  useEffect(() => {
    const loadConversation = async () => {
      if (!selectedAdminId) {
        setMessages([]);
        return;
      }
      try {
        setError("");
        const { data } = await http.get(`/api/chat/${selectedAdminId}`);
        setMessages(data.data);
      } catch (err) {
        setError(getErrorMessage(err));
      }
    };
    loadConversation();
  }, [selectedAdminId]);

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!selectedAdminId) return;
    try {
      setError("");
      setStatus("");
      await http.post("/api/chat", { receiverId: selectedAdminId, message });
      const { data } = await http.get(`/api/chat/${selectedAdminId}`);
      setMessages(data.data);
      setStatus("Message sent");
      setMessage("");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <section>
      <h2>Chat with Admin</h2>
      <div className="card chat-shell">
        <div className="chat-sidebar">
          <h3>Admins</h3>
          <select
            value={selectedAdminId}
            onChange={(e) => setSelectedAdminId(e.target.value)}
            disabled={!admins.length}
          >
            {!admins.length && <option value="">No admins available</option>}
            {admins.map((admin) => (
              <option key={admin._id} value={admin._id}>
                {admin.name} ({admin.email})
              </option>
            ))}
          </select>
          <p className="muted">{selectedAdmin ? `Chatting with ${selectedAdmin.name}` : "Select an admin"}</p>
        </div>

        <div className="chat-main">
          <div className="chat-thread">
            {!messages.length && <p className="muted">No messages yet.</p>}
            {messages.map((item) => {
              const isMine = item.senderId?._id === user?.id;
              return (
                <div key={item._id} className={`chat-bubble ${isMine ? "mine" : "their"}`}>
                  <p>{item.message}</p>
                  <small className="muted">
                    {item.senderId?.name || "User"} - {new Date(item.createdAt).toLocaleString()}
                  </small>
                </div>
              );
            })}
          </div>

          <form className="chat-form" onSubmit={onSubmit}>
            <textarea
              rows={3}
              placeholder="Type your message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              disabled={!selectedAdminId}
            />
            <div className="row-actions">
              <button className="btn" type="submit" disabled={!selectedAdminId}>
                Send
              </button>
              {status && <span className="success">{status}</span>}
            </div>
          </form>
        </div>
      </div>
      {error && <p className="error">{error}</p>}
    </section>
  );
};
