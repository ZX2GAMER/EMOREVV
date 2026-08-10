import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquare, Send, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const AskQuestionChat: React.FC = () => {
  const { chatMessages, startChatConversation, sendChatMessage } = useStore();
  const [open, setOpen] = useState(false);
  const [conversationId, setConversationId] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const messages = useMemo(
    () => chatMessages.filter(item => item.conversationId === conversationId),
    [chatMessages, conversationId]
  );

  const handleSend = async () => {
    if (!message.trim()) return;
    setError('');
    try {
      if (!conversationId) {
        const nextId = await startChatConversation({
          name: name.trim() || 'Customer',
          email: email.trim(),
          message: message.trim(),
        });
        setConversationId(nextId);
      } else {
        await sendChatMessage(conversationId, message.trim(), 'customer');
      }
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send your question.');
    }
  };

  return (
    <>
      <motion.button
        onClick={() => setOpen(true)}
        className="fixed bottom-24 right-6 z-40 flex items-center gap-3 px-5 py-3 bg-gray-950/90 border border-orange-500/30 text-orange-200 rounded-full shadow-2xl backdrop-blur-xl"
        whileHover={{ scale: 1.06, x: -4 }}
        whileTap={{ scale: 0.96 }}
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 2.15, type: 'spring' }}
      >
        <MessageSquare className="w-5 h-5" />
        <span className="font-bold text-sm hidden md:inline whitespace-nowrap">Ask Question</span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            className="fixed bottom-40 right-4 z-50 w-[calc(100vw-2rem)] max-w-sm overflow-hidden rounded-2xl border border-orange-500/20 bg-gray-950 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-gray-800 p-4">
              <div>
                <h3 className="font-bold text-white">Ask EMOREV</h3>
                <p className="text-xs text-gray-500">Send a question to the admin</p>
              </div>
              <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-72 space-y-3 overflow-y-auto p-4">
              {!conversationId && (
                <div className="grid grid-cols-1 gap-2">
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Your name"
                    className="rounded-xl border border-gray-800 bg-gray-900 px-3 py-2 text-sm text-white outline-none focus:border-orange-500/50"
                  />
                  <input
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Email for reply"
                    className="rounded-xl border border-gray-800 bg-gray-900 px-3 py-2 text-sm text-white outline-none focus:border-orange-500/50"
                  />
                </div>
              )}

              {messages.map(item => (
                <div key={item.id} className={`flex ${item.sender === 'admin' ? 'justify-start' : 'justify-end'}`}>
                  <div className={`max-w-[82%] rounded-2xl px-3 py-2 text-sm ${
                    item.sender === 'admin'
                      ? 'bg-gray-800 text-gray-100'
                      : 'bg-orange-500 text-white'
                  }`}>
                    {item.message}
                  </div>
                </div>
              ))}

              {conversationId && messages.every(item => item.sender !== 'admin') && (
                <p className="text-center text-xs text-gray-500">Question sent. Admin reply will appear here when available.</p>
              )}

              {error && <p className="text-xs text-red-300">{error}</p>}
            </div>

            <div className="flex gap-2 border-t border-gray-800 p-3">
              <input
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') handleSend();
                }}
                placeholder="Type your question..."
                className="flex-1 rounded-xl border border-gray-800 bg-gray-900 px-3 py-2 text-sm text-white outline-none focus:border-orange-500/50"
              />
              <button onClick={handleSend} className="rounded-xl bg-orange-500 px-3 text-white hover:bg-orange-600">
                <Send className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AskQuestionChat;