import { Message } from 'telegraf/typings/core/types/typegram';

export interface ParsedMessage {
  timestamp: string;
  username: string;
  firstName: string;
  userId: number;
  chatId: number;
  messageText: string;
  messageType: string;
}

export function parseMessage(message: Message): ParsedMessage {
  const date = new Date();
  const timestamp = date.toISOString();
  
  const user = message.from;
  const chat = message.chat;
  
  if (!user || !chat) {
    throw new Error('Invalid message: missing user or chat information');
  }

  let messageText = '';
  let messageType = 'unknown';

  if ('text' in message && message.text) {
    messageText = message.text;
    messageType = 'text';
  } else if ('photo' in message) {
    messageText = '[Photo message]';
    messageType = 'photo';
  } else if ('video' in message) {
    messageText = '[Video message]';
    messageType = 'video';
  } else if ('document' in message) {
    messageText = '[Document message]';
    messageType = 'document';
  } else if ('audio' in message) {
    messageText = '[Audio message]';
    messageType = 'audio';
  } else if ('voice' in message) {
    messageText = '[Voice message]';
    messageType = 'voice';
  } else if ('animation' in message) {
    messageText = '[Animation message]';
    messageType = 'animation';
  } else if ('sticker' in message) {
    messageText = '[Sticker message]';
    messageType = 'sticker';
  } else if ('location' in message) {
    messageText = '[Location message]';
    messageType = 'location';
  } else if ('venue' in message) {
    messageText = '[Venue message]';
    messageType = 'venue';
  } else if ('contact' in message) {
    messageText = '[Contact message]';
    messageType = 'contact';
  } else if ('dice' in message) {
    messageText = '[Dice message]';
    messageType = 'dice';
  } else if ('poll' in message) {
    messageText = '[Poll message]';
    messageType = 'poll';
  } else if ('game' in message) {
    messageText = '[Game message]';
    messageType = 'game';
  } else if ('new_chat_members' in message) {
    const newMembers = message.new_chat_members;
    const memberNames = newMembers.map(member => member.first_name).join(', ');
    messageText = `[New members added: ${memberNames}]`;
    messageType = 'system';
  } else if ('left_chat_member' in message) {
    const leftMember = message.left_chat_member;
    messageText = `[Member left: ${leftMember.first_name}]`;
    messageType = 'system';
  } else if ('new_chat_title' in message) {
    messageText = `[Group title changed to: ${message.new_chat_title}]`;
    messageType = 'system';
  } else if ('new_chat_photo' in message) {
    messageText = '[Group photo changed]';
    messageType = 'system';
  } else if ('delete_chat_photo' in message) {
    messageText = '[Group photo deleted]';
    messageType = 'system';
  } else if ('chat_background_changed' in message) {
    messageText = '[Chat background changed]';
    messageType = 'system';
  } else if ('message_auto_delete_timer_changed' in message) {
    const timer = message.message_auto_delete_timer_changed.message_auto_delete_time;
    messageText = `[Message auto delete timer set to ${timer} seconds]`;
    messageType = 'system';
  } else if ('pinned_message' in message) {
    const pinned = message.pinned_message;
    let pinnedText = '[Content]';
    if ('text' in pinned && typeof pinned.text === 'string') {
      pinnedText = pinned.text;
    } else if ('caption' in pinned && typeof pinned.caption === 'string') {
      pinnedText = pinned.caption;
    }
    messageText = `[Message pinned: ${pinnedText}]`;
    messageType = 'system';
  } else if ('chat_boost' in message) {
    messageText = '[Chat boosted]';
    messageType = 'system';
  } else if ('chat_boost_removed' in message) {
    messageText = '[Chat boost removed]';
    messageType = 'system';
  } else if ('message_reaction' in message) {
    messageText = '[Message reaction]';
    messageType = 'system';
  } else if ('message_reaction_count' in message) {
    messageText = '[Message reaction count]';
    messageType = 'system';
  } else {
    console.log('Unknown message structure:', message);
    messageText = '[Unknown message type]';
    messageType = 'unknown';
  }

  return {
    timestamp,
    username: user.username || '',
    firstName: user.first_name || '',
    userId: user.id,
    chatId: chat.id,
    messageText,
    messageType
  };
}

export function formatMessageForStorage(parsedMessage: ParsedMessage): string {
  const { timestamp, username, firstName, userId, chatId, messageText, messageType } = parsedMessage;
  
  return `${timestamp} | @${username} (ID: ${userId}) | ${firstName} | ${chatId} | ${messageType} | ${messageText}`;
}