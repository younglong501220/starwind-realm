import React from 'react';
import { DialogueChoice } from '../game/types';
import { Sparkles, HeartHandshake, Compass } from 'lucide-react';

interface StoryDialogueProps {
  speaker: string;
  avatarType?: string;
  text: string;
  choices: DialogueChoice[];
  onChoiceSelect: (choice: DialogueChoice) => void;
  isEnding?: boolean;
}

export const StoryDialogue: React.FC<StoryDialogueProps> = ({
  speaker,
  avatarType = 'lulu',
  text,
  choices,
  onChoiceSelect,
  isEnding = false,
}) => {
  const getAvatarBadge = () => {
    switch (avatarType) {
      case 'lulu':
        return {
          icon: '🧸',
          title: '發條小熊精靈・露露',
          bg: 'from-amber-600 to-yellow-600',
        };
      case 'eliot':
        return {
          icon: '🧣',
          title: '艾略特',
          bg: 'from-red-600 to-rose-700',
        };
      case 'shylph':
        return {
          icon: '🍃',
          title: '風之遊俠・希爾菲',
          bg: 'from-emerald-600 to-teal-700',
        };
      case 'artisan':
        return {
          icon: '⚙️',
          title: '老工匠大師・巴爾特',
          bg: 'from-amber-700 to-orange-800',
        };
      case 'queen':
        return {
          icon: '👑',
          title: '白星女王・母親的靈魂',
          bg: 'from-purple-600 to-indigo-700',
        };
      default:
        return {
          icon: '✨',
          title: speaker,
          bg: 'from-amber-500 to-amber-700',
        };
    }
  };

  const badge = getAvatarBadge();

  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[94%] max-w-4xl z-30 pointer-events-auto">
      <div className="relative bg-slate-950/92 backdrop-blur-xl border-2 border-amber-300/60 rounded-2xl p-5 md:p-6 shadow-[0_20px_50px_rgba(0,0,0,0.85)] text-slate-100 overflow-hidden">
        {/* Decorative corner embellishments */}
        <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-amber-400 pointer-events-none" />
        <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-amber-400 pointer-events-none" />
        <div className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-amber-400 pointer-events-none" />
        <div className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-amber-400 pointer-events-none" />

        {/* Speaker Name Tag */}
        <div className="flex items-center gap-2.5 mb-2.5">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-lg bg-amber-950/80 border border-amber-400/40 shadow-inner">
            {badge.icon}
          </div>
          <div>
            <span className="font-serif text-amber-300 font-bold tracking-wide text-sm md:text-base flex items-center gap-1.5">
              {badge.title}
              <Sparkles className="w-3.5 h-3.5 text-amber-400 inline" />
            </span>
          </div>
        </div>

        {/* Dialogue Main Text */}
        <div className="text-slate-100 text-sm md:text-base leading-relaxed tracking-wide min-h-[50px] font-sans antialiased pl-1 border-l-2 border-amber-500/20 mb-4">
          {text}
        </div>

        {/* Choice Buttons */}
        {choices && choices.length > 0 && (
          <div className="flex flex-col sm:flex-row flex-wrap gap-2.5 pt-2 border-t border-amber-500/20">
            {choices.map((choice, idx) => (
              <button
                key={idx}
                onClick={() => onChoiceSelect(choice)}
                className="group relative flex-1 min-w-[200px] text-left px-4 py-2.5 rounded-xl border border-amber-400/40 bg-gradient-to-r from-slate-900/90 via-slate-800/80 to-amber-950/40 hover:from-amber-600 hover:via-amber-500 hover:to-yellow-500 hover:border-amber-200 text-amber-100 hover:text-slate-950 font-medium text-xs md:text-sm transition-all duration-200 shadow-md hover:shadow-amber-500/20 hover:-translate-y-0.5 active:translate-y-0"
              >
                <div className="flex items-center gap-2">
                  <Compass className="w-4 h-4 text-amber-400 group-hover:text-slate-950 shrink-0 transition-colors" />
                  <span className="line-clamp-2">{choice.text}</span>
                </div>
              </button>
            ))}
          </div>
        )}

        {isEnding && (
          <div className="mt-3 flex items-center justify-end text-xs text-amber-300/80 gap-1.5">
            <HeartHandshake className="w-4 h-4 text-rose-400" />
            <span>心靈的羈絆永不褪色，願微風常伴左右。</span>
          </div>
        )}
      </div>
    </div>
  );
};
