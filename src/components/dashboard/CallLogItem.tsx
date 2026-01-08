import { useState } from 'react';
import { format } from 'date-fns';
import { Phone, Play, FileText, Clock, User, Calendar, Timer, Bot } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { CallLog } from '@/types/call';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from '@/components/ui/button';

interface CallLogItemProps {
  log: CallLog;
}

export function CallLogItem({ log }: CallLogItemProps) {
  const [isOpen, setIsOpen] = useState(false);

  const callerName = log.agentName || log.phoneNumber || "Unknown Caller";

  const getLogDate = (item: any) => {
    const val = item.createdAt || item.start_time || item.startTime;
    return val ? new Date(val) : null;
  };
  const logDate = getLogDate(log);
  
  // จัดรูปแบบวันที่ (MMM d, yyyy) และเวลา (h:mm a)
  const dateStr = logDate ? format(logDate, 'MMM d, yyyy') : '';
  const timeStr = logDate ? format(logDate, 'h:mm a') : '';
  
  const callTime = log.createdAt 
    ? new Date(log.createdAt).toLocaleString('th-TH') 
    : new Date().toLocaleTimeString();
    
  const status = log.status || "Unknown";
  
  const duration = typeof log.duration === 'number' 
    ? `${Math.floor(log.duration / 60)}:${(log.duration % 60).toString().padStart(2, '0')}` 
    : log.duration || "0:00";

  const audioUrl = (log as any).audioUrl || (log as any).recordingUrl; 
  const transcript = (log as any).transcript;
  const messages = (log as any).messages || [];
  
  const hasAudio = !!audioUrl; 
  
  const hasTranscript = messages.length > 0 || !!transcript;

  return (
    <>
      <div 
        onClick={() => setIsOpen(true)}
        className="group flex items-center justify-between p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:shadow-sm transition-all cursor-pointer mb-3"
      >
        <div className="flex items-center gap-4">
          <div className={`h-10 w-10 rounded-full flex items-center justify-center transition-colors
            ${status.toLowerCase() === 'completed' ? 'bg-blue-50 text-blue-600' : 'bg-red-50 text-red-600'}`}
          >
            <Phone className="w-5 h-5" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                {callerName}
              </span>
              <div className="flex gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                 {hasAudio && <Play className="w-3 h-3 text-blue-500" />}
                 {hasTranscript && <FileText className="w-3 h-3 text-purple-500" />}
              </div>
            </div>
            
            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
              <Calendar className="h-3 w-3 text-slate-400" /> 

              <div className="flex items-center gap-1">
                  <span>{dateStr}</span>
                  <span className="opacity-60 font-light">{timeStr}</span> 
              </div>

              <Phone className="h-3 w-3 text-slate-400" /> 
              <span>{log.phoneNumber || 'Unknown'}</span>
              
              <span>•</span>
              
              <span className="capitalize">{log.direction || "inbound"}</span>
            </div>
          </div>
        </div>

        <div className="text-right">
          <div className="flex items-center justify-end gap-2">
            <span className="flex items-center gap-1.5 font-mono text-sm text-slate-700 font-semibold bg-slate-100 px-2 py-0.5 rounded-md">
              <Clock className="h-3.5 w-3.5 text-slate-400" /> 
              {duration}
            </span>
          </div>
          
          <Badge 
            variant="outline" 
            className={`text-[10px] mt-1 px-2 py-0 h-5 font-normal border-0 capitalize
              ${status.toLowerCase() === 'completed' 
                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
              }`}
          >
            {status}
          </Badge>
        </div>
      </div>

      {/* Modal (Popup) */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-lg bg-white dark:bg-slate-950 p-0 overflow-hidden gap-0 border shadow-lg [&>button]:hidden">
          
          <DialogHeader className="p-6 bg-slate-50 dark:bg-slate-900/50 border-b">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600">
                        <User className="h-6 w-6" />
                    </div>
                    <div>
                        <DialogTitle className="text-xl font-bold text-gray-900 dark:text-gray-100">
                            {callerName}
                        </DialogTitle>
                        <DialogDescription className="text-sm flex flex-wrap items-center gap-3 mt-1.5">
                            <span className="flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5" /> 
                                {dateStr || '-'}
                            </span>
                            <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" /> 
                                {timeStr || '-'}
                            </span>
                            <span className="flex items-center gap-1 text-green-600 font-medium bg-green-50 px-1.5 py-0.5 rounded-md">
                                <Timer className="w-3.5 h-3.5" /> 
                                {duration} mins
                            </span>
                        </DialogDescription>
                    </div>
                </div>
            </div>
          </DialogHeader>

          <div className="p-6 space-y-6">
            <div className="space-y-3">
                <h4 className="text-sm font-semibold flex items-center gap-2 text-gray-900 dark:text-gray-200">
                    <Play className="w-4 h-4 text-blue-500" /> 
                    Voice Recording
                </h4>
                <div className="bg-slate-100 dark:bg-slate-900 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                    {audioUrl ? (
                        <audio controls className="w-full h-8 custom-audio" key={audioUrl}>
                            <source src={audioUrl} type="audio/mpeg" />
                            Your browser does not support the audio element.
                        </audio>
                    ) : (
                        <div className="flex items-center justify-center h-8 text-[11px] text-muted-foreground italic bg-slate-200/50 dark:bg-slate-800/50 rounded">
                            No recording available
                        </div>
                    )}
                </div>
            </div>

            {/* Transcript Section */}
            <div className="space-y-3">
                <h4 className="text-sm font-semibold flex items-center gap-2 text-gray-900 dark:text-gray-200">
                    <FileText className="w-4 h-4 text-purple-500" /> 
                    Conversation
                </h4>
                
                  <ScrollArea className="h-[350px] w-full rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4">
                    {messages.length > 0 ? (
                        <div className="space-y-4">
                            {messages.map((msg: any, idx: number) => (
                                <div key={idx} className={`flex gap-3 ${msg.role === 'assistant' || msg.role === 'agent' ? 'flex-row' : 'flex-row-reverse'}`}>
                                    <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center border shadow-sm ${msg.role === 'user' ? 'bg-blue-50 text-blue-600' : 'bg-slate-900 text-white'}`}>
                                        {msg.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                                    </div>
                                    
                                    <div className={`px-4 py-2 rounded-2xl text-sm max-w-[60%] break-words ${
                                        msg.role === 'user' 
                                        ? 'bg-blue-600 text-white rounded-tr-none' 
                                        : 'bg-white border text-slate-700 rounded-tl-none'
                                    }`}>
                                        {msg.content}
                                    </div>
                                    
                                </div>
                            ))}
                        </div>
                    ) : hasTranscript ? (
                        <p className="text-sm leading-7 text-gray-600 dark:text-gray-300 whitespace-pre-wrap font-mono">
                            {transcript}
                        </p>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-xs gap-2 opacity-60">
                                <FileText className="w-8 h-8 opacity-20" />
                                <span>No conversation data</span>
                        </div>
                    )}
                </ScrollArea>
            </div>
          </div>
          
          <div className="p-4 border-t bg-slate-50 dark:bg-slate-900/30 flex justify-end">
             <Button variant="outline" size="sm" onClick={() => setIsOpen(false)}>Close</Button>
          </div>

        </DialogContent>
      </Dialog>
    </>
  );
}