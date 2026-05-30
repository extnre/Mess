  import React, { useState, useEffect, useRef } from 'react';
  import './App.css';

  // Начальные данные чатов
  const INITIAL_CHATS = [
    {
      id: 1, name: "Алекс", color: "#0A84FF", initial: "А", type: "private",
      messages: [
        { id: 101, text: "Привет! Как продвигается Telegram clone?", sender: "them", time: "23:40", reactions: [] },
        { id: 102, text: "Уже почти сделали macOS интерфейс 😎", sender: "me", time: "23:41", reactions: [] }
      ]
    },
    {
      id: 2, name: "Мария", color: "#32D74B", initial: "М", type: "private",
      messages: [ { id: 201, text: "Уже протестировала UI", sender: "them", time: "18:12", reactions: [] } ]
    },
    {
      id: 3, name: "Design Team", color: "#5E5CE6", initial: "DT", type: "group",
      messages: [ { id: 301, text: "Всем привет! Скинул макеты в фигму.", sender: "them", time: "14:03", reactions: [] } ]
    }
  ];

  const MOCK_CONTACTS = [
    { id: 1, name: "Алекс", status: "Был(а) недавно", color: "#0A84FF", initial: "А" },
    { id: 2, name: "Мария", status: "В сети", color: "#32D74B", initial: "М" },
    { id: 3, name: "Иван Разработчик", status: "Был(а) вчера", color: "#FF9F0A", initial: "И" },
    { id: 4, name: "Директор", status: "Был(а) на этой неделе", color: "#FF375F", initial: "Д" }
  ];

  const EMOJI_LIST = ['👍', '❤️', '😂', '😮', '🔥'];

  const App = () => {
    const [chats, setChats] = useState(INITIAL_CHATS);
    const [activeChatId, setActiveChatId] = useState(1);
    const [inputValue, setInputValue] = useState("");
    const [hoveredMessageId, setHoveredMessageId] = useState(null);
    
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [isNightMode, setIsNightMode] = useState(true);
    const [activeTab, setActiveTab] = useState('chats');

    // --- СОСТОЯНИЕ МОДАЛЬНОГО ОКНА НАСТРОЕК ---
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [settingsSection, setSettingsSection] = useState('main'); // 'main', 'notifications', 'privacy', 'appearance', 'edit'
    const [slideDirection, setSlideDirection] = useState('forward'); // 'forward' или 'backward'

    // --- СОСТОЯНИЕ ПРОФИЛЯ ПОЛЬЗОВАТЕЛЯ ---
    const [profile, setProfile] = useState({
      name: "EXTNRE",
      phone: "+1 (555) 000-0000",
      username: "extnre_dev",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop"
    });

    // Временные состояния для редактирования
    const [editName, setEditName] = useState(profile.name);
    const [editUsername, setEditUsername] = useState(profile.username);
    const [editPhone, setEditPhone] = useState(profile.phone);
    const [editAvatar, setEditAvatar] = useState(profile.avatar);

    // Другие настройки
    const [notificationsSettings, setNotificationsSettings] = useState({ chats: true, groups: false, sounds: true });
    const [privacySettings, setPrivacySettings] = useState({ phone: 'contacts', lastSeen: 'all' });
    const [accentColor, setAccentColor] = useState('#0A84FF');

    // Состояния для модальных окон создания чатов
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalType, setModalType] = useState('private');
    const [modalInputValue, setModalInputValue] = useState('');

    const messagesEndRef = useRef(null);
    const activeChat = chats.find(c => c.id === activeChatId);

    useEffect(() => { 
      if (activeTab === 'chats') {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); 
      }
    }, [activeChat?.messages, activeChatId, activeTab]);

    const handleNavigation = (tab) => {
      setActiveTab(tab);
      setIsDrawerOpen(false);
    };

    const handleOpenSettings = () => {
      setSettingsSection('main');
      setSlideDirection('forward');
      setIsSettingsOpen(true);
      setIsDrawerOpen(false);
    };

    const handleNavigateSettings = (section, direction = 'forward') => {
      setSlideDirection(direction);
      setSettingsSection(section);
    };

    const handleSelectChat = (chatId) => {
      setActiveChatId(chatId);
      setActiveTab('chats');
    };

    const handleSendMessage = () => {
      if (!inputValue.trim()) return;
      const newMessage = {
        id: Date.now(), text: inputValue, sender: "me",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), reactions: []
      };
      setChats(prev => prev.map(chat => chat.id === activeChatId ? { ...chat, messages: [...chat.messages, newMessage] } : chat));
      setInputValue("");
    };

    const handleKeyPress = (e) => { if (e.key === 'Enter') handleSendMessage(); };

    const toggleReaction = (messageId, emoji) => {
      setChats(prev => prev.map(chat => {
        if (chat.id !== activeChatId) return chat;
        return {
          ...chat,
          messages: chat.messages.map(msg => {
            if (msg.id !== messageId) return msg;
            const hasReaction = msg.reactions.includes(emoji);
            return { ...msg, reactions: hasReaction ? msg.reactions.filter(r => r !== emoji) : [...msg.reactions, emoji] };
          })
        };
      }));
      setHoveredMessageId(null);
    };

    const handleOpenModal = (type) => {
      setIsMenuOpen(false);
      setIsDrawerOpen(false);
      setModalType(type);
      setModalInputValue('');
      setIsModalOpen(true);
    };

    const handleConfirmCreate = () => {
      if (!modalInputValue.trim()) return;
      const newChat = {
        id: Date.now(), 
        name: modalInputValue, 
        color: ['#0A84FF', '#32D74B', '#FF9F0A', '#FF375F'][Math.floor(Math.random() * 4)],
        initial: modalInputValue.substring(0, 2).toUpperCase(), 
        type: modalType, 
        messages: []
      };
      setChats([newChat, ...chats]);
      setActiveChatId(newChat.id);
      setActiveTab('chats');
      setIsModalOpen(false);
      setModalInputValue('');
    };

    // --- ЛОГИКА ИЗМЕНЕНИЯ ПРОФИЛЯ ---
    const handleAvatarChange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const localUrl = URL.createObjectURL(file);
        setEditAvatar(localUrl);
      }
    };

    const handleSaveProfile = () => {
      setProfile({
        name: editName,
        username: editUsername,
        phone: editPhone,
        avatar: editAvatar
      });
      handleNavigateSettings('main', 'backward');
    };

    const handleStartEditProfile = () => {
      setEditName(profile.name);
      setEditUsername(profile.username);
      setEditPhone(profile.phone);
      setEditAvatar(profile.avatar);
      handleNavigateSettings('edit', 'forward');
    };

    // --- РЕНДЕР ЭКРАНОВ ---
    const renderChatArea = () => (
      <div className="mac-chat-area">
        {activeChat ? (
          <>
            <div className="mac-chat-header">
              <div style={styles.chatHeaderInfo}>
                <span style={{fontWeight: 600, fontSize: '15px', letterSpacing: '-0.1px'}}>{activeChat.name}</span>
                <span style={{fontSize: '12px', color: 'var(--mac-text-secondary)', marginTop: '1px'}}>
                  {activeChat.type === 'private' ? 'Был(а) недавно' : `${activeChat.messages.length} сообщений`}
                </span>
              </div>
            </div>
            <div className="mac-messages-container" key={activeChat.id}>
              {activeChat.messages.map((msg, index) => {
                const isIncoming = msg.sender === "them";
                return (
                  <div 
                    key={msg.id} 
                    className={`mac-message-wrapper ${isIncoming ? 'incoming' : 'outgoing'}`}
                    style={{ animationDelay: `${index * 0.05}s` }}
                    onMouseEnter={() => setHoveredMessageId(msg.id)}
                    onMouseLeave={() => setHoveredMessageId(null)}
                  >
                    {hoveredMessageId === msg.id && (
                      <div className="mac-reaction-picker">
                        {EMOJI_LIST.map(emoji => (
                          <span key={emoji} className="mac-reaction-emoji" onClick={() => toggleReaction(msg.id, emoji)}>{emoji}</span>
                        ))}
                      </div>
                    )}
                    <div className="mac-message">
                      {msg.text}
                      <div style={styles.messageTime}>{msg.time} {!isIncoming && <span style={{ color: '#EBF5FF', marginLeft: '4px' }}>✓✓</span>}</div>
                    </div>
                    {msg.reactions.length > 0 && (
                      <div className="mac-reactions-display">
                        {msg.reactions.map(emoji => (
                          <div key={emoji} className="mac-reaction-badge active" onClick={() => toggleReaction(msg.id, emoji)}>{emoji}</div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
            <div className="mac-input-area">
              <button className="mac-icon-btn"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path></svg></button>
              <input className="mac-message-input" placeholder="Напишите сообщение..." value={inputValue} onChange={(e) => setInputValue(e.target.value)} onKeyDown={handleKeyPress}/>
              <button className="mac-icon-btn send-btn" onClick={handleSendMessage}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg></button>
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--mac-text-secondary)' }}>Выберите чат</div>
        )}
      </div>
    );

    const renderContacts = () => (
      <div className="mac-chat-area">
        <div className="mac-chat-header">
          <span style={{fontWeight: 600, fontSize: '15px'}}>Контакты</span>
        </div>
        <div style={{ padding: '10px 20px', flex: 1, overflowY: 'auto' }}>
          {MOCK_CONTACTS.map(contact => (
            <div key={contact.id} style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '12px 0', borderBottom: '1px solid var(--mac-border)', cursor: 'pointer' }}>
              <div style={styles.avatarWrap(contact.color)}>{contact.initial}</div>
              <div>
                <div style={{ fontWeight: 500, fontSize: '15px' }}>{contact.name}</div>
                <div style={{ color: 'var(--mac-text-secondary)', fontSize: '13px', marginTop: '2px' }}>{contact.status}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );

    const renderCalls = () => (
      <div className="mac-chat-area">
        <div className="mac-chat-header">
          <span style={{fontWeight: 600, fontSize: '15px'}}>Звонки</span>
        </div>
        <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center', color: 'var(--mac-text-secondary)', flexDirection: 'column' }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" style={{ marginBottom: '16px', opacity: 0.5 }}>
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
          </svg>
          <span>У вас пока нет недавних звонков</span>
        </div>
      </div>
    );

    const renderSaved = () => (
      <div className="mac-chat-area">
        <div className="mac-chat-header">
          <div style={styles.chatHeaderInfo}>
            <span style={{fontWeight: 600, fontSize: '15px'}}>🔖 Избранное</span>
            <span style={{fontSize: '12px', color: 'var(--mac-text-secondary)', marginTop: '1px'}}>Ваше личное облако</span>
          </div>
        </div>
        <div className="mac-messages-container">
          <div className="mac-message-wrapper outgoing" style={{ alignSelf: 'flex-end' }}>
            <div className="mac-message">Это ваше избранное. Сюда можно пересылать сообщения.</div>
          </div>
        </div>
        <div className="mac-input-area">
          <button className="mac-icon-btn"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path></svg></button>
          <input className="mac-message-input" placeholder="Напишите сообщение..." />
          <button className="mac-icon-btn send-btn"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg></button>
        </div>
      </div>
    );

    // --- РЕНДЕР МОДАЛЬНОГО ОКНА НАСТРОЕК С АНИМАЦИЕЙ ---
    const renderSettingsModal = () => {
      if (!isSettingsOpen) return null;

      const animClass = slideDirection === 'forward' ? 'mac-slide-forward' : 'mac-slide-backward';

      return (
        <div className="mac-settings-overlay" onClick={() => setIsSettingsOpen(false)}>
          <div className="mac-settings-window" onClick={(e) => e.stopPropagation()}>
        

            <div className="mac-modal-animate-container">
              
              {/* ГЛАВНЫЙ ЭКРАН НАСТРОЕК */}
              {settingsSection === 'main' && (
                <div className={`mac-modal-page ${animClass}`}>
                  <div className="mac-settings-modal-header">Настройки</div>
                  
                  <div className="mac-settings-profile-header">
                    <img src={profile.avatar} alt="Profile" className="mac-settings-avatar-large" />
                    <div className="mac-settings-profile-info">
                      <div style={{display: 'flex', gap: '8px', alignItems: 'center'}}>
                        <h2>{profile.name}</h2>
                        <button className="mac-settings-edit-trigger" onClick={handleStartEditProfile}>Редактировать</button>
                      </div>
                      <p>{profile.phone}</p>
                      <p className="mac-username">@{profile.username}</p>
                    </div>
                  </div>

                  <div className="mac-settings-list-group">
                    <div className="mac-settings-item-clickable" onClick={() => handleNavigateSettings('notifications', 'forward')}>
                      <span className="mac-settings-icon">🔔</span>
                      <span className="mac-settings-text">Уведомления и звуки</span>
                      <span className="mac-settings-arrow-right">›</span>
                    </div>
                    <div className="mac-settings-item-clickable" onClick={() => handleNavigateSettings('privacy', 'forward')}>
                      <span className="mac-settings-icon">🔒</span>
                      <span className="mac-settings-text">Конфиденциальность</span>
                      <span className="mac-settings-arrow-right">›</span>
                    </div>
                    <div className="mac-settings-item-clickable" onClick={() => handleNavigateSettings('appearance', 'forward')}>
                      <span className="mac-settings-icon">🎨</span>
                      <span className="mac-settings-text">Настройки оформления</span>
                      <span className="mac-settings-arrow-right">›</span>
                    </div>
                  </div>
                </div>
              )}

              {/* ПОДСТРАНИЦА: РЕДАКТИРОВАНИЕ ПРОФИЛЯ */}
              {settingsSection === 'edit' && (
                <div className={`mac-modal-page ${animClass}`}>
                  <div className="mac-settings-modal-header">
                    <button className="mac-settings-back-btn" onClick={() => handleNavigateSettings('main', 'backward')}>‹ Назад</button>
                    <span>Профиль</span>
                  </div>
                  
                  <div className="mac-settings-edit-avatar-container">
                    <div className="mac-settings-avatar-wrapper">
                      <img src={editAvatar} alt="Превью" className="mac-settings-avatar-large" />
                      <label htmlFor="mac-avatar-input" className="mac-avatar-overlay-label">📷</label>
                      <input id="mac-avatar-input" type="file" accept="image/*" onChange={handleAvatarChange} style={{display: 'none'}} />
                    </div>
                  </div>

                  <div className="mac-settings-group" style={{marginTop: '15px'}}>
                    <div className="mac-settings-row">
                      <span className="mac-settings-row-label">Имя</span>
                      <input type="text" className="mac-modal-input inline-input" value={editName} onChange={e => setEditName(e.target.value)} />
                    </div>
                    <div className="mac-settings-row">
                      <span className="mac-settings-row-label">Юзернейм</span>
                      <input type="text" className="mac-modal-input inline-input" value={editUsername} onChange={e => setEditUsername(e.target.value)} />
                    </div>
                    <div className="mac-settings-row">
                      <span className="mac-settings-row-label">Телефон</span>
                      <input type="text" className="mac-modal-input inline-input" value={editPhone} onChange={e => setEditPhone(e.target.value)} />
                    </div>
                  </div>

                  <button className="mac-modal-btn primary" style={{marginTop: '20px', width: '100%', padding: '10px'}} onClick={handleSaveProfile}>Сохранить</button>
                </div>
              )}

              {/* ПОДСТРАНИЦА: УВЕДОМЛЕНИЯ */}
              {settingsSection === 'notifications' && (
                <div className={`mac-modal-page ${animClass}`}>
                  <div className="mac-settings-modal-header">
                    <button className="mac-settings-back-btn" onClick={() => handleNavigateSettings('main', 'backward')}>‹ Назад</button>
                    <span>Уведомления</span>
                  </div>
                  <div className="mac-settings-group" style={{marginTop: '15px'}}>
                    <div className="mac-settings-row">
                      <span className="mac-settings-row-label">Личные чаты</span>
                      <input type="checkbox" className="mac-toggle" checked={notificationsSettings.chats} onChange={(e) => setNotificationsSettings({...notificationsSettings, chats: e.target.checked})} />
                    </div>
                    <div className="mac-settings-row">
                      <span className="mac-settings-row-label">Группы и каналы</span>
                      <input type="checkbox" className="mac-toggle" checked={notificationsSettings.groups} onChange={(e) => setNotificationsSettings({...notificationsSettings, groups: e.target.checked})} />
                    </div>
                    <div className="mac-settings-row">
                      <span className="mac-settings-row-label">Звук уведомлений</span>
                      <input type="checkbox" className="mac-toggle" checked={notificationsSettings.sounds} onChange={(e) => setNotificationsSettings({...notificationsSettings, sounds: e.target.checked})} />
                    </div>
                  </div>
                </div>
              )}

              {/* ПОДСТРАНИЦА: КОНФИДЕНЦИАЛЬНОСТЬ */}
              {settingsSection === 'privacy' && (
                <div className={`mac-modal-page ${animClass}`}>
                  <div className="mac-settings-modal-header">
                    <button className="mac-settings-back-btn" onClick={() => handleNavigateSettings('main', 'backward')}>‹ Назад</button>
                    <span>Конфиденциальность</span>
                  </div>
                  <div className="mac-settings-group" style={{marginTop: '15px'}}>
                    <div className="mac-settings-row">
                      <span className="mac-settings-row-label">Номер телефона</span>
                      <select className="mac-settings-select" value={privacySettings.phone} onChange={(e) => setPrivacySettings({...privacySettings, phone: e.target.value})}>
                        <option value="all">Все</option>
                        <option value="contacts">Мои контакты</option>
                        <option value="none">Никто</option>
                      </select>
                    </div>
                    <div className="mac-settings-row">
                      <span className="mac-settings-row-label">Последняя активность</span>
                      <select className="mac-settings-select" value={privacySettings.lastSeen} onChange={(e) => setPrivacySettings({...privacySettings, lastSeen: e.target.value})}>
                        <option value="all">Все</option>
                        <option value="contacts">Мои контакты</option>
                        <option value="none">Никто</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* ПОДСТРАНИЦА: ОФОРМЛЕНИЕ */}
              {settingsSection === 'appearance' && (
  <div className={`mac-modal-page ${animClass}`}>
    <div className="mac-settings-modal-header">
      <button className="mac-settings-back-btn" onClick={() => handleNavigateSettings('main', 'backward')}>‹ Назад</button>
      <span>Оформление</span>
    </div>
    
    <div className="mac-settings-group" style={{marginTop: '15px'}}>
      {/* Переключатель ночного режима внутри настроек */}
      <div className="mac-settings-row">
        <span className="mac-settings-row-label">Ночной режим</span>
        <label className="mac-ios-switch">
          <input 
            type="checkbox" 
            checked={isNightMode} 
            onChange={() => setIsNightMode(!isNightMode)} 
          />
          <span className="mac-switch-slider"></span>
        </label>
      </div>

      {/* Выбор акцентного цвета */}
      <div className="mac-settings-row" style={{flexDirection: 'column', alignItems: 'flex-start', gap: '10px', marginTop: '10px'}}>
        <span className="mac-settings-row-label">Цветовой акцент</span>
        <div className="mac-color-picker">
          {[
            { hex: '#0A84FF', name: 'blue' }, 
            { hex: '#32D74B', name: 'green' }, 
            { hex: '#FF9F0A', name: 'orange' }, 
            { hex: '#BF5AF2', name: 'purple' },
            { hex: '#FF375F', name: 'pink' }
          ].map((item) => (
            <div 
              key={item.hex}
              className={`mac-color-dot ${accentColor === item.hex ? 'active' : ''}`}
              style={{ backgroundColor: item.hex }}
              onClick={() => {
                setAccentColor(item.hex);
                document.documentElement.style.setProperty('--mac-accent-blue', item.hex);
              }}
            />
          ))}
        </div>
      </div>
    </div>
  </div>
)}

            </div>
          </div>
        </div>
      );
    };

    return (
      <div className={`mac-app-container ${isNightMode ? 'theme-night' : 'theme-light'}`}>
        
        {/* --- ГЛАВНОЕ БОКОВОЕ МЕНЮ (DRAWER) --- */}
        <div className={`mac-drawer-overlay ${isDrawerOpen ? 'visible' : ''}`} onClick={() => setIsDrawerOpen(false)}></div>
        <div className={`mac-drawer ${isDrawerOpen ? 'open' : ''}`}>
          <div className="mac-drawer-profile">
            <img src={profile.avatar} alt="User" className="mac-drawer-avatar" />
            <div>
              <div style={{fontWeight: 600, fontSize: '15px'}}>{profile.name}</div>
              <div style={{fontSize: '13px', color: 'var(--mac-accent-blue)', marginTop: '4px', cursor: 'pointer'}}>@{profile.username}</div>
            </div>
          </div>
          
          <div className="mac-drawer-menu">
            <DrawerItem onClick={handleOpenSettings} icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>} text="Мой профиль" />
            <div style={{ height: '1px', background: 'rgba(255,255,255,0.05)', margin: '8px 12px' }}></div>
            <DrawerItem onClick={() => handleOpenModal('group')} icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>} text="Создать группу" />
            <DrawerItem onClick={() => handleOpenModal('channel')} icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="11 19 2 12 11 5 11 19"/></svg>} text="Создать канал" />
            <DrawerItem onClick={() => handleNavigation('contacts')} icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><circle cx="12" cy="10" r="2"/></svg>} text="Контакты" />
            <DrawerItem onClick={() => handleNavigation('calls')} icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>} text="Звонки" />
            <DrawerItem onClick={() => handleNavigation('saved')} icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>} text="Избранное" />
            
            <DrawerItem onClick={handleOpenSettings} icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>} text="Настройки" />
            
            <div className="mac-drawer-item" onClick={() => setIsNightMode(!isNightMode)}>
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
  </svg>
  <span>Ночной режим</span>
  <label className="mac-ios-switch" onClick={(e) => e.stopPropagation()}>
    <input 
      type="checkbox" 
      checked={isNightMode} 
      onChange={() => setIsNightMode(!isNightMode)} 
    />
    <span className="mac-switch-slider"></span>
  </label>
</div>
          </div>
        </div>

        {/* --- ЛЕВАЯ ПАНЕЛЬ ЧАТОВ --- */}
        <div className="mac-sidebar">
          <div className="mac-sidebar-header">
            <button className="mac-burger-btn" onClick={() => setIsDrawerOpen(true)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
            </button>
            <div style={{ position: 'relative', flex: 1 }}>
              <svg style={styles.searchIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              <input type="text" className="mac-search-bar" placeholder="Поиск" />
            </div>
            <div style={{ position: 'relative' }}>
              <button className="mac-create-btn" onClick={() => setIsMenuOpen(!isMenuOpen)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
              </button>
              {isMenuOpen && (
                <>
                  <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 999 }} onClick={() => setIsMenuOpen(false)} />
                  <div className="mac-compose-dropdown">
                    <div className="mac-compose-item" onClick={() => handleOpenModal('private')}><span className="mac-compose-icon">👤</span> Новый чат</div>
                    <div className="mac-compose-item" onClick={() => handleOpenModal('group')}><span className="mac-compose-icon">👥</span> Создать группу</div>
                    <div className="mac-compose-item" onClick={() => handleOpenModal('channel')}><span className="mac-compose-icon">📢</span> Создать канал</div>
                  </div>
                </>
              )}
            </div>
          </div>
          
          <div className="mac-chat-list">
            {chats.map(chat => {
              const isActive = chat.id === activeChatId && activeTab === 'chats';
              const lastMessage = chat.messages[chat.messages.length - 1];
              return (
                <div key={chat.id} className={`mac-chat-item ${isActive ? 'active' : ''}`} onClick={() => handleSelectChat(chat.id)}>
                  <div style={styles.avatarWrap(chat.color)}>{chat.initial}</div>
                  <div style={styles.chatInfo}>
                    <div style={styles.chatHeader}>
                      <span className="mac-chat-name" style={styles.chatName}>{chat.name}</span>
                      <span className="mac-chat-time" style={styles.chatTime}>{lastMessage ? lastMessage.time : ''}</span>
                    </div>
                    <div className="mac-chat-snippet" style={{...styles.chatSnippet, color: isActive ? '' : 'var(--mac-text-secondary)'}}>{lastMessage ? lastMessage.text : 'Нет сообщений'}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* --- РЕНДЕР ТЕКУЩЕГО ЭКРАНА В ПРАВОЙ ЧАСТИ --- */}
        {activeTab === 'chats' && renderChatArea()}
        {activeTab === 'contacts' && renderContacts()}
        {activeTab === 'calls' && renderCalls()}
        {activeTab === 'saved' && renderSaved()}

        {/* --- МОДАЛЬНОЕ ОКНО НАСТРОЕК (ПО ЦЕНТРУ С АНИМАЦИЕЙ) --- */}
        {renderSettingsModal()}

        {/* --- МОДАЛЬНОЕ ОКНО ДЛЯ СОЗДАНИЯ ЧАТОВ --- */}
        <div className={`mac-modal-overlay ${isModalOpen ? 'active' : ''}`} onClick={() => setIsModalOpen(false)}>
          <div className="mac-modal-window" onClick={(e) => e.stopPropagation()}>
            <div className="mac-modal-header">
              {modalType === 'group' && 'Создать группу'}
              {modalType === 'channel' && 'Создать канал'}
              {modalType === 'private' && 'Новый чат'}
            </div>
            <div className="mac-modal-body">
              <input 
                type="text" 
                className="mac-modal-input" 
                placeholder={modalType === 'group' ? 'Введите название группы...' : modalType === 'channel' ? 'Введите название канала...' : 'Введите имя...'}
                value={modalInputValue}
                onChange={(e) => setModalInputValue(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleConfirmCreate(); }}
                autoFocus={isModalOpen}
              />
            </div>
            <div className="mac-modal-footer">
              <button className="mac-modal-btn secondary" onClick={() => setIsModalOpen(false)}>Отмена</button>
              <button className="mac-modal-btn primary" onClick={handleConfirmCreate}>Далее</button>
            </div>
          </div>
        </div>

      </div>
    );
  };

  const DrawerItem = ({ icon, text, onClick }) => (
    <div className="mac-drawer-item" onClick={onClick}>
      {icon}
      <span>{text}</span>
    </div>
  );

  const styles = {
    avatarWrap: (bgColor) => ({ width: '42px', height: '42px', borderRadius: '50%', backgroundColor: bgColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '600', fontSize: '16px', color: '#fff', flexShrink: 0 }),
    chatInfo: { flex: 1, overflow: 'hidden' },
    chatHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '2px' },
    chatName: { fontSize: '14px' },
    chatTime: { fontSize: '11.5px', color: 'var(--mac-text-secondary)' },
    chatSnippet: { fontSize: '13.5px', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' },
    chatHeaderInfo: { display: 'flex', flexDirection: 'column' },
    messageTime: { fontSize: '10px', opacity: 0.6, textAlign: 'right', marginTop: '3px', userSelect: 'none' },
    searchIcon: { position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', width: '14px', height: '14px', color: 'var(--mac-text-secondary)', pointerEvents: 'none' }
  };

  export default App;