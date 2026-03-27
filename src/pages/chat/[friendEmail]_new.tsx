import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { selectuser } from "@/Feature/Userslice";
import axios from "axios";
import { useRouter } from "next/router";

interface Message {
  id: string;
  senderEmail: string;
  senderName: string;
  content: string;
  timestamp: string;
  type: 'text' | 'post';
  post?: any;
}

interface Friend {
  email: string;
  name: string;
  photo?: string;
}

const ChatPage = () => {
  const router = useRouter();
  const { friendEmail } = router.query;
  const user = useSelector(selectuser);
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [friend, setFriend] = useState<Friend | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!friendEmail || !user) return;

    const fetchChatData = async () => {
      try {
        // Fetch friend info
        const usersRes = await axios.get("http://localhost:5000/api/users");
        const friendData = usersRes.data.find((u: any) => u.email === friendEmail);
        setFriend(friendData || null);

        // Fetch all posts and filter for shared ones
        const postsRes = await axios.get("http://localhost:5000/api/posts");
        console.log("=== SHARED POSTS DEBUG ===");
        console.log("Current user:", user?.email);
        console.log("Friend:", friendEmail);
        console.log("All posts:", postsRes.data);
        
        const sharedPosts = postsRes.data.filter((post: any) => {
          const isShared = post.sharedWith && post.sharedWith.includes(friendEmail as string);
          console.log(`Post "${post.caption}" sharedWith:`, post.sharedWith, "includes friend:", isShared);
          return isShared && post.userEmail === user?.email;
        });
        
        console.log("Filtered shared posts:", sharedPosts);

        // Convert shared posts to messages
        const postMessages: Message[] = sharedPosts.map((post: any) => ({
          id: `post-${post._id}`,
          senderEmail: post.userEmail,
          senderName: post.userName,
          content: `Shared a post: ${post.caption}`,
          timestamp: post.createdAt,
          type: 'post',
          post: post
        }));

        setMessages(postMessages);
      } catch (error) {
        console.error("Error fetching chat data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchChatData();
  }, [friendEmail, user]);

  const sendMessage = async () => {
    if (!newMessage.trim() || !friendEmail || !user) return;

    try {
      const res = await axios.post("http://localhost:5000/api/chat/send", {
        userEmail1: user.email,
        userEmail2: friendEmail,
        senderEmail: user.email,
        senderName: user.name,
        content: newMessage,
        type: 'text'
      });

      const updatedChat = res.data;
      const newMsg = updatedChat.messages[updatedChat.messages.length - 1];
      
      setMessages([...messages, {
        id: newMsg._id,
        senderEmail: newMsg.senderEmail,
        senderName: newMsg.senderName,
        content: newMsg.content,
        timestamp: newMsg.timestamp,
        type: 'text'
      }]);
      
      setNewMessage("");
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Chat Header */}
      <div className="bg-white border-b px-6 py-4 flex items-center justify-between shadow-sm flex-shrink-0">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => router.back()}
            className="text-gray-600 hover:text-gray-800"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          
          <div className="flex items-center gap-3">
            {friend?.photo ? (
              <img
                src={friend.photo}
                className="w-10 h-10 rounded-full object-cover"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold">
                {friend?.name?.charAt(0) || 'U'}
              </div>
            )}
            <div>
              <h3 className="font-semibold text-gray-800">{friend?.name}</h3>
              <p className="text-xs text-green-500">Active now</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
          </button>
          <button className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <p className="text-gray-500">No shared posts yet</p>
            <p className="text-gray-400 text-sm mt-2">Share posts from Public Space to see them here</p>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.senderEmail === user?.email ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[70%] ${message.senderEmail === user?.email ? 'order-2' : 'order-1'}`}>
                {message.type === 'post' && message.post ? (
                  <div className="bg-white rounded-2xl shadow-md overflow-hidden">
                    <div className="p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-xs font-semibold text-blue-600">SHARED POST</span>
                        <span className="text-xs text-gray-500">
                          {new Date(message.timestamp).toLocaleString()}
                        </span>
                      </div>
                      
                      <div className="bg-gray-50 rounded-lg p-3 mb-3">
                        <p className="text-sm font-medium text-gray-800 mb-2">{message.post.caption}</p>
                        {message.post.mediaType === "image" && message.post.mediaUrl && (
                          <img
                            src={`http://localhost:5000${message.post.mediaUrl}`}
                            className="w-full rounded-lg max-h-48 object-cover"
                          />
                        )}
                        {message.post.mediaType === "video" && message.post.mediaUrl && (
                          <video
                            controls
                            className="w-full rounded-lg max-h-48"
                          >
                            <source
                              src={`http://localhost:5000${message.post.mediaUrl}`}
                              type="video/mp4"
                            />
                          </video>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span>By {message.senderName}</span>
                        <span>•</span>
                        <span>{message.post.likes?.length || 0} likes</span>
                        <span>•</span>
                        <span>{message.post.comments?.length || 0} comments</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className={`px-4 py-2 rounded-2xl ${
                    message.senderEmail === user?.email 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-white text-gray-800 shadow-md'
                  }`}>
                    <p className="text-sm">{message.content}</p>
                    <p className={`text-xs mt-1 ${
                      message.senderEmail === user?.email ? 'text-blue-100' : 'text-gray-500'
                    }`}>
                      {new Date(message.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Message Input - Fixed Position */}
      <div className="bg-white border-t px-6 py-4 flex-shrink-0">
        <div className="flex items-center gap-3">
          <button className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
            </svg>
          </button>
          
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Type a message..."
            className="flex-1 px-4 py-2 bg-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          
          <button
            onClick={sendMessage}
            className="p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50"
            disabled={!newMessage.trim()}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
