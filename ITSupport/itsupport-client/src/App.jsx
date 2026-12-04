import { useEffect, useState } from 'react';
import EmployeeDashboard from './pages/EmployeeDashboard';
import AdminDashboard from './pages/AdminDashboard';
import { api } from './services/api';
import './App.css';
import './dashboard-upgrade.css';
import './navigation.css';
import './sage-cream-theme.css';

//Code from https://www.educative.io/answers/build-an-ai-chatbot-with-react-and-openai-part-1
//and https://www.educative.io/answers/build-an-ai-chatbot-with-react-and-openai-part-2 for chatbot
const API_KEY = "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"; // Make sure to protect this in production code

// Setting up context using system role
const systemMessage = {
  role: "system",
  content: "IT support for people who need help on computers and technology and may ask you first before going to a person",
};

export default function App() {


  const [messages, setMessages] = useState([
      {
        role: 'assistant',
        message: "Hello! What do you need help with today?",
      },
    ]);
    const [inputMessage, setInputMessage] = useState("");
  
    const handleSend = async () => {
      if (inputMessage.trim() === "") return;
  
      const newMessage = {
        message: inputMessage.trim(),
      };
      setInputMessage("");
  
      await chatBotCommunication(newMessage);
    };
  
    async function chatBotCommunication(newMessage) {
  
      const headerParameters = {
        Authorization: "Bearer " + API_KEY,
        "Content-Type": "application/json",
      };
  
      const bodyParameters = {
        model: "gpt-6-luna",
        messages: [
          systemMessage, // The system message DEFINES the logic of our CyberBot
          { role: 'user', content: newMessage.message }, // The messages from our chat with CyberBot
        ],
      };
  
      const requestOptions = {
        method: "POST",
        headers: headerParameters,
        body: JSON.stringify(bodyParameters),
      };
  
      const endpointUrl = new URL("https://api.openai.com/v1/chat/completions");
      try {
      const response = await fetch(endpointUrl, requestOptions);
      if (!response.ok) {
        const errorData = await response.json();
        if (errorData && errorData.error) {
          const { code, message, param, type } = errorData.error;
          throw new Error(`Error Code: ${code}, Message: ${message}, Param: ${param}, Type: ${type}`);
        } else {
          throw new Error('Unknown error');
        }
      }
      const responseData = await response.json();
      console.log("Query: ", newMessage.message);
      console.log("Response: ", responseData);
      setMessages([
        { role: 'user', message: newMessage.message },
        { role: 'assistant', message: responseData.choices[0].message.content },
      ]);
    } catch (error) {
      console.error("Error:", error.message);
      setMessages([
        ...messages,
        { role: 'assistant', message: "Sorry, I encountered an error. Please try again." },
      ]);
    }
  }


  const [page, setPage] = useState('employee');
  const [activeSection, setActiveSection] = useState('employee-devices');

  function switchPage(nextPage) {
    setPage(nextPage);
    setActiveSection(nextPage === 'employee' ? 'employee-devices' : 'admin-tickets');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function goToSection(sectionId) {
    setActiveSection(sectionId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    api.getUsers().then(data => {
      setUsers(data);
      const first = data.find(u => u.role === 'Employee');
      if (first) setSelectedUserId(String(first.id));
    }).catch(err => setError(`Unable to load employees: ${err.message}`));
  }, []);
  const employees = users.filter(u => u.role === 'Employee');
  const selectedUser = employees.find(u => String(u.id) === selectedUserId);

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand"><div className="brand-icon">IT</div><div><strong>IT Support</strong><small>Asset Management</small></div></div>
        <nav className="dashboard-navigation" aria-label="Dashboard navigation">
          <button type="button" className={`dashboard-nav-parent ${page === 'employee' ? 'is-active' : ''}`} onClick={() => switchPage('employee')} aria-current={page === 'employee' ? 'page' : undefined}>
            <span className="nav-parent-icon" aria-hidden="true">▦</span><span>Employee Dashboard</span><span className="nav-chevron" aria-hidden="true">{page === 'employee' ? '⌄' : '›'}</span>
          </button>
          {page === 'employee' && <div className="dashboard-nav-children">
            <button type="button" className={`dashboard-nav-child ${activeSection === 'employee-devices' ? 'is-active' : ''}`} onClick={() => goToSection('employee-devices')}>Assigned Devices</button>
            <button type="button" className={`dashboard-nav-child ${activeSection === 'employee-tickets' ? 'is-active' : ''}`} onClick={() => goToSection('employee-tickets')}>Support Tickets</button>
          </div>}
          <button type="button" className={`dashboard-nav-parent ${page === 'admin' ? 'is-active' : ''}`} onClick={() => switchPage('admin')} aria-current={page === 'admin' ? 'page' : undefined}>
            <span className="nav-parent-icon" aria-hidden="true">⚙</span><span>IT Admin Dashboard</span><span className="nav-chevron" aria-hidden="true">{page === 'admin' ? '⌄' : '›'}</span>
          </button>
          {page === 'admin' && <div className="dashboard-nav-children">
            <button type="button" className={`dashboard-nav-child ${activeSection === 'admin-tickets' ? 'is-active' : ''}`} onClick={() => goToSection('admin-tickets')}>Support Management</button>
            <button type="button" className={`dashboard-nav-child ${activeSection === 'admin-inventory' ? 'is-active' : ''}`} onClick={() => goToSection('admin-inventory')}>Device Inventory</button>
          </div>}
        </nav>
      </aside>
      <main className="main-content">
        <header className="topbar"><span>IT Support &amp; Asset Management System</span>
          {page === 'employee' && <select aria-label="Select employee" value={selectedUserId} onChange={e => setSelectedUserId(e.target.value)}>
            {employees.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>}
        </header>
        {error && <div className="dashboard error">{error}</div>}
        {page === 'employee' && selectedUser && <EmployeeDashboard user={selectedUser} activeSection={activeSection} />}
        {page === 'employee' && !selectedUser && !error && <div className="dashboard">Loading employees...</div>}
        {page === 'admin' && <AdminDashboard activeSection={activeSection} />}
      </main>

    <div className="app-container">
      <h1 className="chat-title">AI-Chat Bot</h1>
      <div className="messages-container">
        {messages.map((message, index) => (
        <div key={index}>{message.message}</div>
      ))}
      </div>
      <div className="input-container">
        <input
          type="text"
          placeholder="Type a message"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
        />
        <button type="button" onClick={handleSend}>
          Send
        </button>
      </div>
    </div>
    
    </div>
  );
}
