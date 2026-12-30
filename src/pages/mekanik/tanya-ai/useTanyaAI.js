import { useRef, useState } from 'react';
import { toast } from 'react-toastify';
import { aiService } from '../../../services/api';
import {
  createAIMessage,
  createErrorMessage,
  createUserMessage,
} from './messageHelpers';

export function useTanyaAI() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  const sendPrompt = async (rawText) => {
    const text = (rawText ?? input).trim();
    if (text.length < 10) {
      toast.error('Tuliskan keluhan minimal 10 karakter agar AI bisa menganalisis');
      return;
    }
    if (text.length > 1200) {
      toast.error('Pertanyaan maksimal 1200 karakter');
      return;
    }

    const userMsg = createUserMessage(text);
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const { data } = await aiService.getRepairAdvice(text);
      const aiMsg = createAIMessage(data?.advice);
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      const errMsg = createErrorMessage(err);
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setLoading(false);
      setTimeout(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
      }, 60);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!loading) void sendPrompt();
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if (!loading) void sendPrompt();
    }
  };

  return {
    messages,
    setMessages,
    input,
    setInput,
    loading,
    bottomRef,
    sendPrompt,
    handleSubmit,
    handleKeyDown,
  };
}
