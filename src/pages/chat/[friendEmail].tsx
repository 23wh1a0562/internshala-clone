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
  const [sharedPosts, setSharedPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [chatId, setChatId] = useState<string | null>(null);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!friendEmail || !user) return;

    const fetchChatData = async () => {
      try {
        const usersRes = await axios.get("http://localhost:5000/api/users");
        const friendData = usersRes.data.find((u: any) => u.email === friendEmail);
        setFriend(friendData || null);

        const chatRes = await axios.get(
          `http://localhost:5000/api/chat/${user.email}/${friendEmail}`
        );
        const chat = chatRes.data;
        setChatId(chat._id);

        const displayMessages: Message[] = [];
        
        // Fetch shared posts first
        console.log("=== DEBUGGING SHARED POSTS ===");
        console.log("Current user email:", user?.email);
        console.log("Friend email:", friendEmail);
        
        const postsRes = await axios.get("http://localhost:5000/api/posts");
        console.log("All posts from DB:", postsRes.data);
        
        const shared = postsRes.data.filter((post: any) => {
          // Handle posts without userEmail field (older posts)
          const postUserEmail = post.userEmail || user?.email;
          
          // Check if this post was shared TO the current user BY the friend
          const isSharedToCurrentUser = post.sharedWith && post.sharedWith.includes(user?.email as string);
          const isFromFriend = postUserEmail === friendEmail;
          
          // OR check if this post was shared TO the friend BY the current user
          const isSharedToFriend = post.sharedWith && post.sharedWith.includes(friendEmail as string);
          const isFromCurrentUser = postUserEmail === user?.email;
          
          console.log(`Checking post: "${post.caption}"`, {
            hasUserEmail: !!post.userEmail,
            userEmail: post.userEmail,
            hasSharedWith: !!post.sharedWith,
            sharedWith: post.sharedWith,
            isSharedToCurrentUser,
            isFromFriend,
            isSharedToFriend,
            isFromCurrentUser
          });
          
          // Show posts shared between these two users (both directions)
          return (isSharedToCurrentUser && isFromFriend) || (isSharedToFriend && isFromCurrentUser);
        });

        console.log("Filtered shared posts:", shared);
        console.log("Shared posts length:", shared.length);

        // Add shared posts as messages
        shared.forEach((post: any) => {
          displayMessages.push({
            id: `post-${post._id}`,
            senderEmail: post.userEmail,
            senderName: post.userName,
            content: `Shared a post: ${post.caption}`,
            timestamp: post.createdAt,
            type: 'post',
            post: post
          });
        });

        // Add chat messages
        chat.messages.forEach((msg: any) => {
          if (msg.type === 'post') {
            // Find the post for this message
            const post = shared.find((p: any) => p._id === msg.postId);
            if (post) {
              displayMessages.push({
                id: msg._id,
                senderEmail: msg.senderEmail,
                senderName: msg.senderName,
                content: msg.content,
                timestamp: msg.timestamp,
                type: 'post',
                post: post
              });
            }
          } else {
            displayMessages.push({
              id: msg._id,
              senderEmail: msg.senderEmail,
              senderName: msg.senderName,
              content: msg.content,
              timestamp: msg.timestamp,
              type: 'text'
            });
          }
        });

        displayMessages.sort((a, b) => 
          new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
        );

        setMessages(displayMessages);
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

      const newMsg: Message = {
        id: Date.now().toString(),
        senderEmail: user.email,
        senderName: user.name,
        content: newMessage,
        timestamp: new Date().toISOString(),
        type: 'text'
      };

      setMessages([...messages, newMsg]);
      setNewMessage("");
      
    } catch (error) {
      console.error("Send error:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!friend) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Friend not found</h2>
          <button 
            onClick={() => router.back()}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Go Back
          </button>
        </div>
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
            {(friend && friend.photo) ? (
              <img
                src={friend.photo}
                className="w-10 h-10 rounded-full object-cover"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold">
                {friend.name.charAt(0)}
              </div>
            )}
            <div>
              <h3 className="font-semibold text-gray-800">{friend.name || 'Friend'}</h3>
              <p className="text-xs text-green-500">Active now</p>
            </div>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div 
        id="messages-container"
        className="flex-1 overflow-y-auto px-6 py-4 space-y-4 relative"
      >
        {messages.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <p className="text-gray-500">No messages yet</p>
            <p className="text-gray-400 text-sm mt-2">Start a conversation or share posts from Public Space</p>
          </div>
        ) : (
          <>
            {messages.map((message) => (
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
            ))}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Message Input - Fixed Position */}
      <div className="bg-white border-t px-6 py-4 flex-shrink-0 sticky bottom-0">
        <div className="flex items-center gap-3">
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
