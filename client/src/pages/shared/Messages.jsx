import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import { api } from '../../api';
import { useAuth } from '../../auth';

export default function Messages() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const toUserId = searchParams.get('to'); // Reads the ?to=123 from the URL

  const [convs, setConvs] = useState([]);
  const [active, setActive] = useState(null);
  const [activeName, setActiveName] = useState('');
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');

  const loadConversations = () => api.get('/messages/conversations').then(r => setConvs(r.data));

  useEffect(() => {
    loadConversations().then(() => {
      // If the URL has ?to=123, automatically open that conversation
      if (toUserId) {
        open(toUserId);
      }
    });
  }, [toUserId]);

  async function open(otherId) {
    const { data } = await api.get(`/messages/${otherId}`);
    setActive(otherId);
    setMsgs(data.messages);
    
    // Find the name of the active conversation in the list
    const existing = convs.find(c => c.other_id.toString() === otherId.toString());
    if (existing) {
      setActiveName(existing.other_name);
    } else {
      setActiveName('Farmer'); // Fallback if it's a brand new conversation
    }
  }

  async function send() {
    if (!text.trim() || !active) return;
    await api.post('/messages', { to_user_id: active, body: text });
    setText(''); 
    open(active);
    loadConversations(); // Refresh the sidebar to show the latest message
  }

  return (
    <DashboardLayout title="Messages" navItems={[
      {to:user.role==='farmer'?'/farmer':'/buyer', label:'Dashboard'},
      {to:`/${user.role}/messages`, label:'Messages'}
    ]}>
      <div className="grid md:grid-cols-3 gap-4" style={{height:'70vh'}}>
        
        {/* Sidebar */}
        <div className="card overflow-y-auto">
          <h3 className="font-bold mb-2">Conversations</h3>
          {convs.map(c => (
            <button key={c.id} onClick={()=>open(c.other_id)}
              className={`w-full text-left p-2 rounded mb-1 hover:bg-cream transition-colors ${active?.toString()===c.other_id.toString()?'bg-cream border-l-2 border-forest':''}`}>
              <p className="font-medium text-sm flex justify-between">
                {c.other_name} 
                {c.unread > 0 && <span className="bg-red-500 text-white text-xs px-1.5 rounded-full">{c.unread}</span>}
              </p>
              <p className="text-xs text-gray-500 truncate">{c.last_message || 'No messages yet'}</p>
            </button>
          ))}
          {!convs.length && <p className="text-sm text-gray-500">No conversations yet.</p>}
        </div>

        {/* Chat Area */}
        <div className="card col-span-2 flex flex-col bg-gray-50">
          {!active ? (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-gray-400 text-sm">Select a conversation to start chatting.</p>
            </div>
          ) : (
            <>
              <div className="border-b pb-2 mb-3">
                <h3 className="font-bold">{activeName}</h3>
              </div>
              
              <div className="flex-1 overflow-y-auto mb-3 space-y-2 pr-2">
                {msgs.map(m => (
                  <div key={m.id} className={`max-w-[70%] px-3 py-2 rounded-xl text-sm shadow-sm
                    ${m.sender_id===user.id ? 'ml-auto bg-forest text-white rounded-br-none' : 'bg-white text-charcoal rounded-bl-none'}`}>
                    {m.body}
                  </div>
                ))}
              </div>
              
              <div className="flex gap-2">
                <input className="input" value={text} onChange={e=>setText(e.target.value)}
                  onKeyDown={e=>e.key==='Enter'&&send()} placeholder="Type a message…"/>
                <button onClick={send} className="btn-primary" disabled={!text.trim()}>Send</button>
              </div>
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}