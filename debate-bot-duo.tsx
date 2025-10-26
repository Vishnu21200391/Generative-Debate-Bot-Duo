import React, { useState, useEffect } from 'react';
import { Sparkles, RotateCcw, Volume2 } from 'lucide-react';

const DebateBotDuo = () => {
  const [topic, setTopic] = useState('');
  const [debateStarted, setDebateStarted] = useState(false);
  const [currentTurn, setCurrentTurn] = useState(0);
  const [debateHistory, setDebateHistory] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeSpeaker, setActiveSpeaker] = useState(null);
  const [currentText, setCurrentText] = useState('');
  const [displayedText, setDisplayedText] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechEnabled, setSpeechEnabled] = useState(true);

  const personas = {
    pro: {
      name: "Dr. Alexandra Chen",
      title: "Policy Advocate",
      color: "#3b82f6",
      avatar: "👩‍💼",
      voice: { pitch: 1.1, rate: 0.95 }
    },
    con: {
      name: "Prof. Marcus Rivera",
      title: "Critical Analyst",
      color: "#a855f7",
      avatar: "👨‍🏫",
      voice: { pitch: 0.9, rate: 0.9 }
    }
  };

  const generateArgument = (side, turn, topic) => {
    const arguments = {
      pro: [
        `Good evening everyone. I stand before you today to advocate for ${topic}. The evidence is compelling and the benefits are clear. We've seen remarkable success in communities that have embraced this approach. The data shows consistent positive outcomes across multiple metrics - from economic growth to social wellbeing. This isn't just theory; it's proven practice.`,
        `I appreciate my colleague's concerns, but let's look at the bigger picture. Yes, every solution comes with challenges, but we can't let perfect be the enemy of good. The pilot programs have shown us that with proper implementation and oversight, the benefits far exceed the costs. We're talking about measurable improvements in people's lives. Real families, real communities seeing real change.`,
        `My friend raises the issue of unintended consequences - and that's a fair point. But here's what the research tells us: when we compare regions that adopted this versus those that didn't, the difference is striking. Quality of life indicators improved by 40%. Economic productivity increased. Social cohesion strengthened. These aren't flukes - they're patterns we see consistently across different contexts and cultures.`,
        `Let me bring this home with a final thought. We stand at a crossroads. We can choose caution and maintain the status quo, or we can choose progress based on evidence. I've shown you the data, the success stories, and the carefully designed frameworks for implementation. The question isn't whether we can afford to do this - it's whether we can afford not to. Thank you.`
      ],
      con: [
        `Thank you. Now, I have deep respect for my colleague, but I must challenge this optimistic narrative about ${topic}. What we're not hearing about are the failures, the hidden costs, and the voices of those who've been negatively impacted. Before we rush forward, we need to ask harder questions. Who really benefits? Who pays the price? And what are we not being told?`,
        `These "success stories" need context. Cherry-picked data doesn't give us the full picture. For every community that succeeded, how many struggled? What happened to vulnerable populations during the transition? What about the small businesses that couldn't adapt? The environmental impacts that weren't measured? We're making decisions that affect millions of lives - we owe them honest analysis, not just inspiring anecdotes.`,
        `The 40% improvement statistic sounds impressive until you examine the methodology. Which metrics were chosen and why? What time frame are we talking about? Correlation isn't causation. I've reviewed studies showing very different outcomes when you include longer-term data and broader impact measures. Some communities saw initial gains followed by serious downstream problems that took years to become apparent.`,
        `In closing, I'm not against progress - I'm against reckless optimism. History is full of well-intentioned policies that created more problems than they solved. We need rigorous, independent evaluation. We need to hear from critics, not just champions. We need contingency plans for when things go wrong. Moving forward without these safeguards isn't brave - it's irresponsible. Thank you.`
      ]
    };

    return arguments[side][turn] || `Thank you all for this thoughtful debate on ${topic}.`;
  };

  // Text typing animation with speech
  useEffect(() => {
    if (!currentText) {
      setDisplayedText('');
      return;
    }

    // Speak the text if speech is enabled
    if (speechEnabled && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(currentText);
      const persona = activeSpeaker === 'pro' ? personas.pro : personas.con;
      utterance.pitch = persona.voice.pitch;
      utterance.rate = persona.voice.rate;
      utterance.lang = 'en-US';
      
      setIsSpeaking(true);
      
      utterance.onend = () => {
        setIsSpeaking(false);
        setTimeout(() => {
          setActiveSpeaker(null);
          setIsGenerating(false);
        }, 1000);
      };
      
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    }

    let index = 0;
    setDisplayedText('');
    
    const interval = setInterval(() => {
      
      if (index < currentText.length) {
        setDisplayedText(currentText.slice(0, index + 1));
        index++;
      } else {
        clearInterval(interval);
        if (!speechEnabled) {
          setTimeout(() => {
            setActiveSpeaker(null);
            setIsGenerating(false);
          }, 1000);
        }
      }
    }, 30);

    return () => {
      clearInterval(interval);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [currentText, speechEnabled, activeSpeaker]);

  const startDebate = () => {
    if (!topic.trim()) return;
    setDebateStarted(true);
    setDebateHistory([]);
    setCurrentTurn(0);
    generateNextTurn([], 0);
  };

  const generateNextTurn = (history, turn) => {
    if (turn >= 8) return;
    
    setIsGenerating(true);
    const side = turn % 2 === 0 ? 'pro' : 'con';
    setActiveSpeaker(side);
    
    setTimeout(() => {
      const argument = generateArgument(side, Math.floor(turn / 2), topic);
      setCurrentText(argument);
      
      const newEntry = {
        side,
        speaker: personas[side].name,
        argument,
        turn: Math.floor(turn / 2) + 1
      };
      
      const newHistory = [...history, newEntry];
      setDebateHistory(newHistory);
      setCurrentTurn(turn + 1);
    }, 1000);
  };

  const continueDebate = () => {
    if (!isGenerating && currentTurn < 8) {
      generateNextTurn(debateHistory, currentTurn);
    }
  };

  const resetDebate = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setTopic('');
    setDebateStarted(false);
    setDebateHistory([]);
    setCurrentTurn(0);
    setActiveSpeaker(null);
    setCurrentText('');
    setIsSpeaking(false);
  };

  const toggleSpeech = () => {
    setSpeechEnabled(!speechEnabled);
    if (speechEnabled && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const exampleTopics = [
    "implementing universal basic income",
    "banning social media for children under 16",
    "mandatory AI ethics training in schools",
    "four-day work weeks for all industries",
    "government regulation of cryptocurrency"
  ];

  if (!debateStarted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6 flex items-center justify-center">
        <div className="max-w-2xl w-full">
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-white mb-4">Debate Arena</h1>
            <p className="text-slate-300 text-xl">
              Watch two experts debate any topic in real-time
            </p>
          </div>

          <div className="bg-slate-800/50 backdrop-blur rounded-3xl shadow-2xl p-8 border border-slate-700">
            <div className="mb-8">
              <label className="block text-sm font-semibold text-slate-300 mb-3">
                Enter your debate topic:
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && startDebate()}
                placeholder="e.g., Should AI replace human teachers?"
                className="w-full px-5 py-4 bg-slate-900 border-2 border-slate-600 rounded-xl focus:outline-none focus:border-blue-500 text-white text-lg placeholder-slate-500"
              />
            </div>

            <div className="mb-8">
              <p className="text-sm text-slate-400 mb-3">Quick topics:</p>
              <div className="flex flex-wrap gap-2">
                {exampleTopics.map((example, idx) => (
                  <button
                    key={idx}
                    onClick={() => setTopic(example)}
                    className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-full text-sm text-slate-200 transition-all hover:scale-105"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={startDebate}
              disabled={!topic.trim()}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-slate-700 disabled:to-slate-700 text-white font-bold py-4 px-6 rounded-xl transition-all flex items-center justify-center gap-3 text-lg shadow-lg"
            >
              <Sparkles className="w-6 h-6" />
              Enter the Arena
            </button>

            <div className="mt-8 grid grid-cols-2 gap-4">
              <div className="bg-blue-900/30 rounded-xl p-4 border border-blue-700/50">
                <div className="text-4xl mb-2">{personas.pro.avatar}</div>
                <h3 className="font-bold text-blue-300">{personas.pro.name}</h3>
                <p className="text-xs text-blue-400">{personas.pro.title}</p>
              </div>
              
              <div className="bg-purple-900/30 rounded-xl p-4 border border-purple-700/50">
                <div className="text-4xl mb-2">{personas.con.avatar}</div>
                <h3 className="font-bold text-purple-300">{personas.con.name}</h3>
                <p className="text-xs text-purple-400">{personas.con.title}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Stage Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="inline-flex items-center gap-3 bg-slate-800/80 backdrop-blur px-6 py-3 rounded-full border border-slate-700">
              <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
              <span className="text-white font-semibold">LIVE DEBATE</span>
            </div>
            <button
              onClick={toggleSpeech}
              className={`flex items-center gap-2 px-4 py-3 rounded-full border-2 transition-all ${
                speechEnabled 
                  ? 'bg-green-600 border-green-500 text-white' 
                  : 'bg-slate-700 border-slate-600 text-slate-400'
              }`}
              title={speechEnabled ? 'Speech ON' : 'Speech OFF'}
            >
              <Volume2 className="w-5 h-5" />
              {speechEnabled ? 'ON' : 'OFF'}
            </button>
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">{topic}</h2>
          <p className="text-slate-400">Round {Math.floor(currentTurn / 2) + 1} of 4</p>
        </div>

        {/* Main Stage */}
        <div className="relative mb-8">
          {/* Stage Background */}
          <div className="bg-gradient-to-b from-slate-800 to-slate-900 rounded-3xl p-12 border-2 border-slate-700 shadow-2xl min-h-[500px] relative overflow-hidden">
            {/* Spotlight effects */}
            <div className={`absolute top-0 left-1/4 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl transition-opacity duration-500 ${activeSpeaker === 'pro' ? 'opacity-100' : 'opacity-30'}`}></div>
            <div className={`absolute top-0 right-1/4 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl transition-opacity duration-500 ${activeSpeaker === 'con' ? 'opacity-100' : 'opacity-30'}`}></div>
            
            {/* Debaters */}
            <div className="relative z-10 grid grid-cols-2 gap-12 mb-12">
              {/* Pro Debater */}
              <div className="flex flex-col items-center">
                <div className={`relative transition-all duration-500 ${activeSpeaker === 'pro' ? 'scale-110' : 'scale-100 opacity-60'}`}>
                  <div className="text-9xl mb-4">{personas.pro.avatar}</div>
                  {activeSpeaker === 'pro' && (
                    <div className="absolute -top-4 -right-4">
                      <Volume2 className="w-8 h-8 text-blue-400 animate-pulse" />
                    </div>
                  )}
                </div>
                <div className={`text-center transition-all duration-300 ${activeSpeaker === 'pro' ? 'opacity-100' : 'opacity-60'}`}>
                  <h3 className="text-xl font-bold text-blue-300">{personas.pro.name}</h3>
                  <p className="text-sm text-blue-400">{personas.pro.title}</p>
                  <div className={`mt-2 px-4 py-1 rounded-full text-xs font-semibold ${activeSpeaker === 'pro' ? 'bg-blue-500 text-white' : 'bg-slate-700 text-slate-400'}`}>
                    {activeSpeaker === 'pro' ? 'SPEAKING' : 'LISTENING'}
                  </div>
                </div>
              </div>

              {/* Con Debater */}
              <div className="flex flex-col items-center">
                <div className={`relative transition-all duration-500 ${activeSpeaker === 'con' ? 'scale-110' : 'scale-100 opacity-60'}`}>
                  <div className="text-9xl mb-4">{personas.con.avatar}</div>
                  {activeSpeaker === 'con' && (
                    <div className="absolute -top-4 -right-4">
                      <Volume2 className="w-8 h-8 text-purple-400 animate-pulse" />
                    </div>
                  )}
                </div>
                <div className={`text-center transition-all duration-300 ${activeSpeaker === 'con' ? 'opacity-100' : 'opacity-60'}`}>
                  <h3 className="text-xl font-bold text-purple-300">{personas.con.name}</h3>
                  <p className="text-sm text-purple-400">{personas.con.title}</p>
                  <div className={`mt-2 px-4 py-1 rounded-full text-xs font-semibold ${activeSpeaker === 'con' ? 'bg-purple-500 text-white' : 'bg-slate-700 text-slate-400'}`}>
                    {activeSpeaker === 'con' ? 'SPEAKING' : 'LISTENING'}
                  </div>
                </div>
              </div>
            </div>

            {/* Speech Bubble */}
            {activeSpeaker && (
              <div className="relative z-20">
                <div className={`bg-gradient-to-r ${activeSpeaker === 'pro' ? 'from-blue-900/90 to-blue-800/90' : 'from-purple-900/90 to-purple-800/90'} backdrop-blur rounded-2xl p-6 border-2 ${activeSpeaker === 'pro' ? 'border-blue-500' : 'border-purple-500'} shadow-2xl`}>
                  <div className="flex items-start gap-3 mb-3">
                    <div className="text-2xl">{activeSpeaker === 'pro' ? personas.pro.avatar : personas.con.avatar}</div>
                    <div>
                      <h4 className={`font-bold ${activeSpeaker === 'pro' ? 'text-blue-300' : 'text-purple-300'}`}>
                        {activeSpeaker === 'pro' ? personas.pro.name : personas.con.name}
                      </h4>
                    </div>
                  </div>
                  <p className="text-white text-lg leading-relaxed">
                    {displayedText}
                    <span className="inline-block w-1 h-5 bg-white ml-1 animate-pulse"></span>
                  </p>
                </div>
              </div>
            )}

            {!activeSpeaker && currentTurn < 8 && (
              <div className="text-center">
                <button
                  onClick={continueDebate}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-4 px-8 rounded-xl transition-all shadow-lg text-lg"
                >
                  Next Speaker
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Transcript */}
        <div className="bg-slate-800/50 backdrop-blur rounded-2xl p-6 border border-slate-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-white">Debate Transcript</h3>
            <button
              onClick={resetDebate}
              className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-slate-300 transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              New Debate
            </button>
          </div>
          
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {debateHistory.map((entry, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-lg ${entry.side === 'pro' ? 'bg-blue-900/30 border-l-4 border-blue-500' : 'bg-purple-900/30 border-l-4 border-purple-500'}`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xl">{entry.side === 'pro' ? personas.pro.avatar : personas.con.avatar}</span>
                  <span className={`font-semibold ${entry.side === 'pro' ? 'text-blue-300' : 'text-purple-300'}`}>
                    {entry.speaker}
                  </span>
                  <span className="text-slate-500 text-sm">Round {entry.turn}</span>
                </div>
                <p className="text-slate-300 text-sm">{entry.argument}</p>
              </div>
            ))}
          </div>

          {currentTurn >= 8 && (
            <div className="mt-6 text-center">
              <div className="inline-block bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold py-3 px-6 rounded-xl">
                🎭 Debate Complete! Both sides have presented their cases.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DebateBotDuo;