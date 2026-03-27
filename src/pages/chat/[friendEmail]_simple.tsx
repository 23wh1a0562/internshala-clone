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

// WhatsApp-style date formatting functions
const formatMessageTime = (timestamp: string) => {
  const date = new Date(timestamp);
  const now = new Date();
  
  // If same day, show time only
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  }
  
  // If yesterday, show "Yesterday"
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) {
    return "Yesterday";
  }
  
  // If within this week, show day name
  const weekAgo = new Date(now);
  weekAgo.setDate(weekAgo.getDate() - 7);
  if (date > weekAgo) {
    return date.toLocaleDateString('en-US', { weekday: 'long' });
  }
  
  // Otherwise show date
  return date.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric' 
  });
};

const formatFullDate = (timestamp: string) => {
  const date = new Date(timestamp);
  const now = new Date();
  
  // If same day, show "Today"
  if (date.toDateString() === now.toDateString()) {
    return "Today";
  }
  
  // If yesterday, show "Yesterday"
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) {
    return "Yesterday";
  }
  
  // Otherwise show full date
  return date.toLocaleDateString('en-US', { 
    weekday: 'long',
    month: 'short', 
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
  });
};

const ChatPage = () => {
  const router = useRouter();
  const { friendEmail } = router.query;
  const user = useSelector(selectuser);
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [friend, setFriend] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!friendEmail || !user) return;

    const fetchData = async () => {
      try {
        // Get friend info
        const usersRes = await axios.get("http://localhost:5000/api/users");
        const friendData = usersRes.data.find((u: any) => u.email === friendEmail);
        setFriend(friendData);

        // Get ALL posts
        const postsRes = await axios.get("http://localhost:5000/api/posts");
        
        // Filter posts shared with this friend
        const sharedPosts = postsRes.data.filter((post: any) => {
          const isShared = post.sharedWith && post.sharedWith.includes(friendEmail as string);
          return isShared;
        });

        // Convert to messages
        const allMessages: Message[] = sharedPosts.map((post: any) => ({
          id: `post-${post._id}`,
          senderEmail: post.userEmail,
          senderName: post.userName,
          content: post.caption,
          timestamp: post.createdAt,
          type: 'post',
          post: post
        }));

        setMessages(allMessages);
        
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [friendEmail, user]);

  const sendMessage = async () => {
    if (!newMessage.trim()) return;

    try {
      const res = await axios.post("http://localhost:5000/api/chat/send", {
        userEmail1: user.email,
        userEmail2: friendEmail,
        senderEmail: user.email,
        senderName: user.name,
        content: newMessage,
        type: 'text'
      });

      const newMsg: Message = {
        id: Date.now().toString(),
        senderEmail: user.email,
        senderName: user.name,
        content: newMessage,
        timestamp: new Date().toISOString(),
        type: 'text' as const
      };

      setMessages([...messages, newMsg]);
      setNewMessage("");
      
    } catch (error) {
      console.error("Send error:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading chat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-4">
          <button onClick={() => router.back()} className="text-gray-600 hover:text-gray-800">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold">
              {friend?.name?.charAt(0) || 'F'}
            </div>
            
            <div>
              <h3 className="font-semibold text-gray-800">{friend?.name || 'Friend'}</h3>
              <p className="text-xs text-green-500">Active now</p>
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        {messages.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500 text-lg">No shared posts yet</p>
            <p className="text-gray-400 text-sm mt-2">Share posts from Public Space to see them here</p>
          </div>
        ) : (
          <>
            {messages.map((message, index) => {
              // Debug: Log message timestamps
              console.log(`Message ${index}: ${message.timestamp} - ${new Date(message.timestamp).toDateString()}`);
              
              // Check if we need to show a date separator
              const showDateSeparator = index === 0 || 
                new Date(message.timestamp).toDateString() !== 
                new Date(messages[index - 1].timestamp).toDateString();
              
              console.log(`Show date separator for message ${index}: ${showDateSeparator}`);
              
              return (
                <React.Fragment key={message.id}>
                  {/* Date Separator */}
                  {showDateSeparator && (
                    <div className="flex items-center justify-center my-4">
                      <div className="bg-gray-200 text-gray-600 text-xs px-3 py-1 rounded-full">
                        {(() => {
                          const dateStr = formatFullDate(message.timestamp);
                          console.log(`Date separator showing: ${dateStr}`);
                          return dateStr;
                        })()}
                      </div>
                    </div>
                  )}
                  
                  {/* Message */}
                  <div className={`flex ${message.senderEmail === user?.email ? 'justify-end' : 'justify-start'} mb-2`}>
                    <div className={`max-w-[70%] ${message.senderEmail === user?.email ? 'order-2' : 'order-1'}`}>
                      {message.type === 'post' ? (
                        <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-200">
                          <div className="p-4">
                            <div className="flex items-center gap-2 mb-3">
                              <span className="text-xs font-bold text-blue-600">📤 SHARED POST</span>
                              <span className="text-xs text-gray-500 ml-2">
                                {formatMessageTime(message.timestamp)}
                              </span>
                            </div>
                            
                            <div className="bg-gray-50 rounded-lg p-3">
                              <p className="text-sm font-medium text-gray-800 mb-3">
                                {(() => {
                                  const content = message.content;
                                  console.log(`Original content: "${content}"`);
                                  
                                  // Simple approach: remove everything before the last word
                                  let cleanContent = content;
                                  const words = content.trim().split(' ');
                                  if (words.length > 3) {
                                    // If there are many words, assume the first few are duplicate names/dates
                                    cleanContent = words.slice(-2).join(' '); // Take last 2 words
                                  } else if (words.length > 1 && words[0] === words[1]) {
                                    // If first two words are identical, remove the duplicate
                                    cleanContent = words.slice(1).join(' ');
                                  }
                                  
                                  console.log(`Cleaned content: "${cleanContent}"`);
                                  return cleanContent || content;
                                })()}
                              </p>
                              
                              {/* Debug media info */}
                              {(() => {
                                console.log(`Post media info:`, {
                                  mediaType: message.post?.mediaType,
                                  mediaUrl: message.post?.mediaUrl,
                                  fullUrl: message.post?.mediaUrl ? `http://localhost:5000${message.post.mediaUrl}` : 'N/A'
                                });
                                return null;
                              })()}
                              
                              {message.post?.mediaType === "image" && message.post.mediaUrl && (
                                <img
                                  src={`http://localhost:5000${message.post.mediaUrl}`}
                                  className="w-full rounded-lg max-h-64 object-cover"
                                  alt="Shared post"
                                  onError={(e) => {
                                    console.error(`Image failed to load: http://localhost:5000${message.post.mediaUrl}`);
                                    e.currentTarget.style.display = 'none';
                                  }}
                                  onLoad={() => {
                                    console.log(`Image loaded successfully: http://localhost:5000${message.post.mediaUrl}`);
                                  }}
                                />
                              )}
                              
                              {message.post?.mediaType === "video" && message.post.mediaUrl && (
                                <video
                                  controls
                                  className="w-full rounded-lg max-h-64"
                                  onError={(e) => {
                                    console.error(`Video failed to load: http://localhost:5000${message.post.mediaUrl}`);
                                  }}
                                >
                                  <source
                                    src={`http://localhost:5000${message.post.mediaUrl}`}
                                    type="video/mp4"
                                  />
                                </video>
                              )}
                            </div>
                            
                            <div className="flex items-center justify-between text-xs text-gray-500 mt-2">
                              <span>By {message.senderName}</span>
                              <div className="flex gap-2">
                                <span>❤️ {message.post?.likes?.length || 0}</span>
                                <span>💬 {message.post?.comments?.length || 0}</span>
                              </div>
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
                            {formatMessageTime(message.timestamp)}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </React.Fragment>
              );
            })}
          </>
        )}
      </div>

      {/* Input */}
      <div className="bg-white border-t px-6 py-4 shadow-lg">
        <div className="flex items-center gap-3">
          <button className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg">
            📎
          </button>
          
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Type a message..."
            className="flex-1 px-4 py-3 bg-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          
          <button
            onClick={sendMessage}
            className="p-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50"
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
