import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { GET_CHATS, GET_CHAT_MESSAGES } from '../graphql/queries';
import { CREATE_CHAT, INSERT_MESSAGE, SEND_MESSAGE_ACTION, DELETE_CHAT } from '../graphql/mutations';
import { Chat, Message } from '../types';

export const useChat = (userId: string | null) => {
  const [activeChat, setActiveChat] = useState<Chat | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Query chats
  const { data: chatsData, loading: chatsLoading, error: chatsError, refetch: refetchChats } = useQuery(GET_CHATS, {
    skip: !userId,
    fetchPolicy: 'cache-and-network'
  });

  // Query messages for active chat
  const { data: messagesData, loading: messagesLoading, refetch: refetchMessages } = useQuery(GET_CHAT_MESSAGES, {
    variables: { chatId: activeChat?.id },
    skip: !activeChat?.id,
    fetchPolicy: 'cache-and-network'
  });

  // Mutations
  const [createChatMutation] = useMutation(CREATE_CHAT);
  const [insertMessage] = useMutation(INSERT_MESSAGE);
  const [sendMessageAction] = useMutation(SEND_MESSAGE_ACTION);
  const [deleteChatMutation] = useMutation(DELETE_CHAT);

  const chats: Chat[] = chatsData?.chats?.map((chat: any) => ({
    id: chat.id,
    title: chat.title,
    createdAt: chat.created_at,
    updatedAt: chat.updated_at,
    userId: chat.user_id
  })) || [];

  const messages: Message[] = messagesData?.messages?.map((message: any) => ({
    id: message.id,
    content: message.content,
    role: message.role,
    chatId: message.chat_id,
    userId: message.user_id,
    createdAt: message.created_at
  })) || [];

  const selectChat = (chat: Chat) => {
    setActiveChat(chat);
  };

  const createChat = async () => {
    if (!userId) return;

    try {
      const { data } = await createChatMutation({
        variables: {
          title: 'New Chat'
        }
      });

      if (data?.insert_chats_one) {
        const newChat: Chat = {
          id: data.insert_chats_one.id,
          title: data.insert_chats_one.title,
          createdAt: data.insert_chats_one.created_at,
          updatedAt: data.insert_chats_one.updated_at,
          userId: data.insert_chats_one.user_id
        };
        
        setActiveChat(newChat);
        await refetchChats();
      }
    } catch (err: any) {
      console.error('Failed to create chat:', err);
      setError(err.message || 'Failed to create chat');
    }
  };

  const sendMessage = async (content: string) => {
    if (!activeChat || !userId) return;

    setLoading(true);
    setError(null);

    try {
      // Step 1: Insert user message into database
      await insertMessage({
        variables: {
          chat_id: activeChat.id,
          content
        }
      });

      // Step 2: Trigger Hasura Action to call n8n workflow
      const { data } = await sendMessageAction({
        variables: {
          chat_id: activeChat.id,
          message: content
        }
      });

      if (!data?.sendMessage?.success) {
        throw new Error(data?.sendMessage?.message || 'Failed to process message');
      }

      // Step 3: Refetch messages to get the AI response
      await refetchMessages();

      // Update chat title if it's the first message
      if (messages.length === 0) {
        await refetchChats();
      }

    } catch (err: any) {
      console.error('Failed to send message:', err);
      setError(err.message || 'Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  const deleteChat = async (chatId: string) => {
    try {
      await deleteChatMutation({
        variables: { chatId }
      });

      if (activeChat?.id === chatId) {
        setActiveChat(null);
      }

      await refetchChats();
    } catch (err: any) {
      console.error('Failed to delete chat:', err);
      setError(err.message || 'Failed to delete chat');
    }
  };

  return {
    chats,
    activeChat,
    messages,
    loading: loading || chatsLoading || messagesLoading,
    error: error || chatsError?.message || null,
    selectChat,
    createChat,
    sendMessage,
    deleteChat
  };
};