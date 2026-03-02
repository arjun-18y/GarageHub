import { useEffect, useMemo, useState } from "react";
import { getErrorMessage, http } from "../../api/http";
import { useAuth } from "../../context/AuthContext";

export const AdminChatPage = () => {
  const { user } = useAuth();
  const [clients, setClients] = useState([]);
  const [selectedClientId, setSelectedClientId] = useState("");
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  const selectedClient = useMemo(
    () => clients.find((client) => client._id === selectedClientId),
    [clients, selectedClientId]
  );

  useEffect(() => {
    const loadClients = async () => {
      try {
        const { data } = await http.get("/api/users");
        const onlyClients = data.data.filter((entry) => entry.role === "client");
        setClients(onlyClients);
        if (onlyClients[0]) setSelectedClientId(onlyClients[0]._id);
      } catch (err) {
        setError(getErrorMessage(err));
      }
    };
    loadClients();
  }, []);

  useEffect(() => {
    const loadConversation = async () => {
      if (!selectedClientId) {
        setMessages([]);
        return;
      }
      try {
        setError("");
        const { data } = await http.get(`/api/chat/${selectedClientId}`);
        setMessages(data.data);
      } catch (err) {
        setError(getErrorMessage(err));
      }
    };
    loadConversation();
  }, [selectedClientId]);

  const sendMessage = async (event) => {
    event.preventDefault();
    if (!selectedClientId) return;
    try {
      setError("");
      setStatus("");
      await http.post("/api/chat", {
        receiverId: selectedClientId,
        message
      });
      setMessage("");
      setStatus("Message sent");
      const { data } = await http.get(`/api/chat/${selectedClientId}`);
      setMessages(data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <section>
      <h2>Admin Chat</h2>
      <div className="card chat-shell">
        <div className="chat-sidebar">
          <h3>Clients</h3>
          <select
            value={selectedClientId}
            onChange={(e) => setSelectedClientId(e.target.value)}
            disabled={!clients.length}
          >
            {!clients.length && <option value="">No clients available</option>}
            {clients.map((client) => (
              <option key={client._id} value={client._id}>
                {client.name} ({client.email})
              </option>
            ))}
          </select>
          <p className="muted">
            {selectedClient ? `Chatting with ${selectedClient.name}` : "Select a client"}
          </p>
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
                    {item.senderId?.name || "User"} • {new Date(item.createdAt).toLocaleString()}
                  </small>
                </div>
              );
            })}
          </div>

          <form className="chat-form" onSubmit={sendMessage}>
            <textarea
              rows={3}
              placeholder="Type message to client"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={!selectedClientId}
              required
            />
            <div className="row-actions">
              <button className="btn" type="submit" disabled={!selectedClientId}>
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
