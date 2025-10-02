import React, { useState, useEffect } from 'react';
import { ChevronRight, Droplet, Heart, Clock, AlertCircle, Calendar } from 'lucide-react';

const MoistureQuiz = () => {
  const [currentStep, setCurrentStep] = useState('landing');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [generatedCopy, setGeneratedCopy] = useState(null);
  const [preGenerating, setPreGenerating] = useState(false);
  const [dataSent, setDataSent] = useState(false);

  const sendToGoogleSheet = async (data) => {
    try {
      await fetch('https://script.google.com/macros/s/AKfycbwNPj0Ln0NHb6Sv343ABicq3BFEPpaERMcD1n16LQoiTXWRe18A7qUGDKaz-j14GiaIfg/exec', {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
      });
      console.log('Data sent to Google Sheet');
    } catch (error) {
      console.error('Error sending to Google Sheet:', error);
    }
  };

  const questions = [
    {
      id: 'severity',
      question: "How would you describe your vaginal dryness?",
      icon: <Droplet className="w-6 h-6" />,
      type: 'single',
      options: [
        { 
          value: 'slight', 
          label: '"Slightly uncomfortable"',
          description: 'I notice some dryness but it\'s manageable most days'
        },
        { 
          value: 'moderate', 
          label: '"Pretty dry"',
          description: 'Sex requires lube every time and isn\'t as enjoyable'
        },
        { 
          value: 'severe', 
          label: '"Sahara Desert dry"',
          description: 'Sex is painful, I avoid intimacy, it feels like sandpaper'
        },
        { 
          value: 'extreme', 
          label: '"So dry I\'m breaking"',
          description: 'I\'ve given up on sex, I\'m scared of tearing or bleeding'
        }
      ]
    },
    {
      id: 'duration',
      question: "How long have you been dealing with this?",
      icon: <Clock className="w-6 h-6" />,
      type: 'single',
      options: [
        { value: 'short', label: 'Less than 3 months', description: 'This is relatively new for me' },
        { value: 'medium', label: '3-6 months', description: 'It\'s been building up slowly' },
        { value: 'long', label: '6-12 months', description: 'Almost a year of frustration' },
        { value: 'chronic', label: 'Over a year', description: 'Way too long' }
      ]
    },
    {
      id: 'libido',
      question: "Beyond dryness, how's your sex drive?",
      icon: <Heart className="w-6 h-6" />,
      type: 'single',
      options: [
        { value: 'good', label: 'Actually pretty good!', description: 'If I wasn\'t dry, I\'d want sex more' },
        { value: 'ok', label: 'Meh, it\'s OK', description: 'Not great, not terrible' },
        { value: 'low', label: 'Pretty low', description: 'Even when not dry, I don\'t want it' },
        { value: 'gone', label: 'Gone completely', description: 'Lost all desire, want it back' }
      ]
    },
    {
      id: 'odor',
      question: "Do you also struggle with vaginal odor or feeling 'off' down there?",
      icon: <AlertCircle className="w-6 h-6" />,
      type: 'single',
      options: [
        { value: 'always', label: 'Yes, all the time', description: 'Constantly worried about smell' },
        { value: 'sometimes', label: 'Sometimes', description: 'It comes and goes' },
        { value: 'rarely', label: 'Rarely', description: 'Only occasionally' },
        { value: 'never', label: 'Never', description: 'Moisture is my only issue' }
      ]
    },
    {
      id: 'situations',
      question: "Which of these apply to you? (Select all that apply)",
      icon: <Calendar className="w-6 h-6" />,
      type: 'multiple',
      options: [
        { value: 'twenties', label: 'I\'m in my 20s' },
        { value: 'thirties', label: 'I\'m in my 30s' },
        { value: 'forties', label: 'I\'m in my 40s' },
        { value: 'fifties_plus', label: 'I\'m 50+' },
        { value: 'birth_control', label: 'On birth control' },
        { value: 'medications', label: 'Take medications (SSRIs, antihistamines, etc.)' },
        { value: 'perimenopause', label: 'Experiencing perimenopause' },
        { value: 'menopause', label: 'Fully menopausal' },
        { value: 'postpartum', label: 'Postpartum' },
        { value: 'high_stress', label: 'High stress levels' }
      ]
    }
  ];

  const getRecommendedBundle = (answersToUse) => {
    const { severity, duration, libido } = answersToUse;
    
    if ((severity === 'severe' || severity === 'extreme') && 
        (duration === 'long' || duration === 'chronic')) {
      return 'juicy-reset';
    }
    
    if ((duration === 'long' || duration === 'chronic') && 
        (severity === 'moderate' || severity === 'severe' || severity === 'extreme')) {
      return 'juicy-reset';
    }
    
    if ((libido === 'low' || libido === 'gone') && 
        (severity === 'moderate' || severity === 'severe')) {
      return 'spark-sensation';
    }
    
    return 'moisture-balance';
  };

  const generateResults = async (answersToUse) => {
    const bundle = getRecommendedBundle(answersToUse);
    
    const bundleInfo = {
      'moisture-balance': {
        name: 'Moisture & Balance Reset Kit',
        price: '$89.97',
        url: 'https://getflowerpower.com/products/moisture-balance-reset-kit',
        products: '2× She Juicy (60-day), Boric Acid, Yoni Oil'
      },
      'juicy-reset': {
        name: 'The 90-Day Juicy Reset',
        price: '$119.97',
        url: 'https://getflowerpower.com/products/the-90-day-juicy-reset',
        products: '3× She Juicy (90-day), Boric Acid, Passion Pills/Yoni Oil'
      },
      'spark-sensation': {
        name: 'Spark & Sensation Bundle',
        price: '$94.97',
        url: 'https://getflowerpower.com/products/spark-sensation-bundle',
        products: '2× She Juicy (60-day), Passion Pills, Boric Acid'
      }
    };

    const selectedBundle = bundleInfo[bundle];
    const situations = (answersToUse.situations || []).join(', ') || 'not specified';

    const prompt = `Write personalized sales copy for women with vaginal dryness. Direct, empathetic, Gary Halbert style.

USER: Severity=${answersToUse.severity}, Duration=${answersToUse.duration}, Libido=${answersToUse.libido}, Odor=${answersToUse.odor}, Life=${situations}

BUNDLE: ${selectedBundle.name} - ${selectedBundle.products}

Return ONLY valid JSON (no markdown):

{
  "moistureType": "SHORT 2-4 word name using flower metaphor (e.g. 'The Parched Bloom' or 'The Wilted Garden' - NOT a full sentence)",
  "emoji": "🌸 or similar",
  "hook": "2 punchy sentences showing you understand THEIR situation",
  "analysis": "4-5 short paragraphs with **bold** and *italic* for emphasis. Use bullet points with • if listing multiple things. Break up walls of text. Reference THEIR answers. Explain: 1) What's happening in THEIR body, 2) Why THEY are dry, 3) Odor connection if applicable, 4) Libido cycle if applicable, 5) Why external lubes AND hormone treatments haven't worked or why natural is better",
  "whyBundle": "3 paragraphs with **bold** and *italic*. Use emojis strategically (💡 ⏰ 🔥). If you use checkmarks, ONLY use them at the START of separate bullet lines, NEVER in the middle of sentences. Explain why THIS bundle for THEM. Make it punchy and scannable.",
  "product1Name": "She Juicy name from bundle",
  "product1Why": "2-3 sentences with **bold** emphasis",
  "product2Name": "Boric Acid",
  "product2Why": "2-3 sentences with **bold** emphasis",
  "product3Name": "Third product",
  "product3Why": "2-3 sentences with **bold** emphasis",
  "timeline": "3-4 sentences. Use **bold** for key timeframes. Be specific and encouraging.",
  "urgencyClose": "2-3 punchy sentences with urgency"
}

Use formatting. Be direct. Reference THEIR answers. Short paragraphs.`;

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 2000,
          messages: [
            { role: 'user', content: prompt }
          ]
        })
      });

      const data = await response.json();
      const content = data.content[0].text;
      
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return { ...parsed, bundle: selectedBundle };
      } else {
        throw new Error('Parse error');
      }
    } catch (error) {
      console.error('Error:', error);
      
      const moistureTypes = {
        'slight': { name: 'The Desert Rose™', emoji: '🌹' },
        'moderate': { name: 'The Parched Bloom™', emoji: '🌸' },
        'severe': { name: 'The Wilted Garden™', emoji: '🥀' },
        'extreme': { name: 'The Forgotten Oasis™', emoji: '🏜️' }
      };
      
      const type = moistureTypes[answersToUse.severity] || moistureTypes.moderate;
      const hasLibidoIssue = answersToUse.libido === 'low' || answersToUse.libido === 'gone';
      const hasOdorIssue = answersToUse.odor === 'always' || answersToUse.odor === 'sometimes';
      
      return {
        moistureType: type.name,
        emoji: type.emoji,
        hook: `You described your dryness as **"${answersToUse.severity}"** and you've been dealing with this for **${answersToUse.duration}**. That's real suffering, and it's about to end.`,
        analysis: `**Here's what's happening in your body right now.**\n\nYou rated your dryness as ${answersToUse.severity}. You've been dealing with this for ${answersToUse.duration}. ${hasLibidoIssue ? '\n\n**And your libido has tanked** - which makes complete sense, because these two issues feed each other:\n\n• You\'re dry → sex hurts\n• You avoid sex → your desire crashes\n• Lower desire → you get even drier\n\nIt\'s a **vicious cycle**.' : ''}\n\n${hasOdorIssue ? '**You also mentioned struggling with odor** or feeling "off" down there. That\'s a clear sign your **pH balance is disrupted**. When your vaginal pH is off, it creates inflammation - and inflammation *kills* both moisture production AND makes the dryness feel even worse.\n\n' : ''}${situations !== 'not specified' ? `Looking at your life situation - *${situations}* - this all makes perfect sense. These factors are **directly impacting** your body's ability to produce natural lubrication.\n\n` : ''}**Here's the truth:** External lubes and temporary fixes will *never* solve this because they don't address what's happening INSIDE your body.\n\n**And hormone creams?** They might help some women, but they come with side effects, don't work for everyone, and still don't fix the *root cause* - your body's natural moisture production system is broken.\n\nYour mucous membranes need internal support. Your gut-vagina axis needs rebalancing. **Your body needs to remember how to produce moisture naturally again.**`,
        whyBundle: `That's exactly why we created **${selectedBundle.name}** specifically for women in your situation.\n\nThis isn't a one-size-fits-all solution. This bundle targets YOUR specific issues: **${answersToUse.severity} dryness** for **${answersToUse.duration}**${hasLibidoIssue ? ' + **loss of desire**' : ''}${hasOdorIssue ? ' + **pH imbalance**' : ''}\n\n💡 **The products work synergistically** - meaning they're more powerful together than alone. While She Juicy works from the inside out to restore your natural moisture production, the other products create the optimal environment for that moisture to thrive${hasLibidoIssue ? ' and help reignite the desire that pain and dryness stole from you' : ''}.\n\n**Women with your exact profile** - same severity, same duration, same issues - typically see *dramatic results* with this specific combination. This isn't guesswork. **This is based on thousands of women who've walked your path before you.**`,
        product1Name: bundle === 'juicy-reset' ? '3× She Juicy (90-day supply)' : '2× She Juicy (60-day supply)',
        product1Why: `This is your **primary moisture weapon**. She Juicy works from the inside out using slippery elm bark - *nature's internal lubricant*. It coats and soothes your mucous membranes, helping your body remember how to produce natural wetness again. ${bundle === 'juicy-reset' ? 'You\'re getting the full **90-day supply** because your severity and duration require a complete system reset.' : 'This **60-day supply** gives you enough time for your body to fully reset its moisture production.'}`,
        product2Name: '1× Boric Acid Suppositories',
        product2Why: hasOdorIssue ? 'You mentioned struggling with **odor and feeling "off"** - this handles that *immediately*. Boric acid restores optimal pH balance, eliminates odor, and creates the perfect environment for moisture to thrive. Use **2x per week** while your body resets.' : 'Maintains **optimal vaginal pH balance**, which is critical for natural moisture production. When your pH is balanced, your body can produce lubrication much more easily. Use **2x per week** as maintenance.',
        product3Name: hasLibidoIssue ? '1× Passion Pills' : '1× Yoni Oil',
        product3Why: hasLibidoIssue ? 'You said your **libido is low or gone**. This formula helps break the cycle - as you get wetter AND your desire returns, they reinforce each other. Natural herbs that support healthy hormone balance, increase pelvic blood flow, and help you actually *want* sex again.' : '**External comfort and confidence** booster. Apply whenever you need immediate soothing or before intimacy. Feels luxurious, smells gorgeous, and gives you instant comfort while the internal supplements work their magic.',
        timeline: answersToUse.severity === 'severe' || answersToUse.severity === 'extreme' ? 'Based on your severity level, most women start noticing the first signs of improvement around **week 3-4** - less pain, slight increase in moisture. Real transformation typically happens between **weeks 8-12**. The longer you\'ve been dry, the longer it takes to fully reset, but *every single woman* who commits sees dramatic results.' : 'Most women with your profile start noticing changes within **2-3 weeks** - less discomfort, slight wetness returning. Significant results usually happen by **week 6-8**. Some women see results even faster.',
        urgencyClose: '⏰ This bundle is **on sale for the next 48 hours only**. After that, the price goes up and you\'ll pay full retail. Don\'t let another month go by feeling dry, uncomfortable, and avoiding intimacy. **Click below and lock in your discount right now.**',
        bundle: selectedBundle
      };
    }
  };

  const handleAnswer = (questionId, value) => {
    const question = questions.find(q => q.id === questionId);
    
    if (question.type === 'multiple') {
      const currentValues = answers[questionId] || [];
      let newAnswers;
      if (currentValues.includes(value)) {
        newAnswers = {
          ...answers,
          [questionId]: currentValues.filter(v => v !== value)
        };
      } else {
        newAnswers = {
          ...answers,
          [questionId]: [...currentValues, value]
        };
      }
      setAnswers(newAnswers);
    } else {
      const newAnswers = { ...answers, [questionId]: value };
      setAnswers(newAnswers);
      
      if (currentQuestion === 3 && !preGenerating) {
        setPreGenerating(true);
        generateResults(newAnswers).then(result => {
          setGeneratedCopy(result);
        });
      }
      
      setTimeout(() => {
        if (currentQuestion < questions.length - 1) {
          setCurrentQuestion(currentQuestion + 1);
        } else {
          if (generatedCopy) {
            setCurrentStep('results');
          } else {
            setLoading(true);
            setCurrentStep('results');
            if (!preGenerating) {
              generateResults(newAnswers).then(result => {
                setGeneratedCopy(result);
                setLoading(false);
              });
            }
          }
        }
      }, 300);
    }
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      if (generatedCopy) {
        setCurrentStep('results');
      } else {
        setLoading(true);
        setCurrentStep('results');
        if (!preGenerating) {
          generateResults(answers).then(result => {
            setGeneratedCopy(result);
            setLoading(false);
          });
        }
      }
    }
  };

  useEffect(() => {
    if (generatedCopy && loading) {
      setLoading(false);
    }
  }, [generatedCopy, loading]);

  useEffect(() => {
    if (currentStep === 'results' && generatedCopy && !dataSent) {
      setDataSent(true);
      sendToGoogleSheet({
        severity: answers.severity,
        duration: answers.duration,
        libido: answers.libido,
        odor: answers.odor,
        situations: (answers.situations || []).join(', '),
        bundleName: generatedCopy.bundle.name,
        bundlePrice: generatedCopy.bundle.price,
        moistureType: generatedCopy.moistureType
      });
    }
  }, [currentStep, generatedCopy, dataSent, answers]);

  const canProceed = () => {
    const question = questions[currentQuestion];
    if (question.type === 'multiple') {
      return answers[question.id] && answers[question.id].length > 0;
    }
    return answers[question.id] !== undefined;
  };

  const parseMarkdown = (text) => {
    if (!text) return text;
    
    return text
      .split('\n')
      .map((line, i) => {
        let processedLine = line
          .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
          .replace(/\*(.*?)\*/g, '<em>$1</em>')
          .replace(/•/g, '•');
        
        return <span key={i} dangerouslySetInnerHTML={{ __html: processedLine }} />;
      })
      .reduce((acc, curr, i) => {
        if (i > 0) acc.push(<br key={`br-${i}`} />);
        acc.push(curr);
        return acc;
      }, []);
  };

  if (currentStep === 'landing') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white p-4">
        <div className="max-w-3xl mx-auto pt-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Discover Your Moisture Type™<br/>In 60 Seconds
            </h1>
            <p className="text-xl text-gray-600 mb-2">
              (And Get Your Custom Solution to End Vaginal Dryness... Naturally)
            </p>
            <p className="text-sm text-pink-600 font-medium">
              ✨ Over 50,000 women have taken this quiz
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
            <div className="space-y-4 mb-8">
              <p className="text-lg text-gray-700 font-semibold">Here's what you're about to discover:</p>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <span className="text-pink-500 text-xl">🌸</span>
                  <p className="text-gray-700">Your specific Moisture Type (and why you're dry)</p>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-pink-500 text-xl">💡</span>
                  <p className="text-gray-700">The ROOT CAUSE of your dryness</p>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-pink-500 text-xl">❌</span>
                  <p className="text-gray-700">Why lubes and hormones haven't worked</p>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-pink-500 text-xl">💧</span>
                  <p className="text-gray-700">Exactly what your body needs to get wet again</p>
                </div>
              </div>
            </div>

            <div className="bg-pink-50 rounded-lg p-4 mb-8">
              <p className="text-sm text-gray-600 text-center">
                ⏱️ This quiz takes 60 seconds • 🔒 Your results are 100% private
              </p>
            </div>

            <button
              onClick={() => setCurrentStep('quiz')}
              className="w-full bg-pink-500 hover:bg-pink-600 text-white font-bold py-4 px-8 rounded-full text-lg transition-all transform hover:scale-105 flex items-center justify-center gap-2"
            >
              Start Quiz Now
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          <p className="text-center text-sm text-gray-500">
            🌸 Doctor-Backed • 🌱 Vegan • 🇺🇸 Made in USA • ✅ 30-Day Guarantee
          </p>
        </div>
      </div>
    );
  }

  if (currentStep === 'quiz') {
    const question = questions[currentQuestion];
    const progress = ((currentQuestion + 1) / questions.length) * 100;

    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white p-4">
        <div className="max-w-2xl mx-auto pt-8">
          <div className="mb-8">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Question {currentQuestion + 1} of {questions.length}</span>
              <span>{Math.round(progress)}% Complete</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className="bg-pink-500 h-3 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="text-pink-500">
                {question.icon}
              </div>
              <h2 className="text-2xl font-bold text-gray-900">
                {question.question}
              </h2>
            </div>

            <div className="space-y-3">
              {question.options.map((option) => {
                const isSelected = question.type === 'multiple' 
                  ? (answers[question.id] || []).includes(option.value)
                  : answers[question.id] === option.value;

                return (
                  <button
                    key={option.value}
                    onClick={() => handleAnswer(question.id, option.value)}
                    className={`w-full text-left p-4 border-2 rounded-xl transition-all group ${
                      isSelected 
                        ? 'border-pink-500 bg-pink-50' 
                        : 'border-gray-200 hover:border-pink-500 hover:bg-pink-50'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {question.type === 'multiple' && (
                        <div className={`w-5 h-5 border-2 rounded flex items-center justify-center flex-shrink-0 mt-0.5 ${
                          isSelected ? 'bg-pink-500 border-pink-500' : 'border-gray-300'
                        }`}>
                          {isSelected && (
                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          )}
                        </div>
                      )}
                      <div className="flex-1">
                        <p className={`font-semibold mb-1 ${
                          isSelected ? 'text-pink-600' : 'text-gray-900 group-hover:text-pink-600'
                        }`}>
                          {option.label}
                        </p>
                        {option.description && (
                          <p className="text-sm text-gray-600">
                            {option.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {question.type === 'multiple' && (
              <>
                <p className="text-sm text-gray-500 mt-4 text-center">
                  ✓ Select all that apply
                </p>
                <button
                  onClick={handleNext}
                  disabled={!canProceed()}
                  className={`w-full mt-6 font-bold py-4 px-8 rounded-full text-lg transition-all flex items-center justify-center gap-2 ${
                    canProceed()
                      ? 'bg-pink-500 hover:bg-pink-600 text-white transform hover:scale-105'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  See My Results
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white p-4 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-pink-500 border-t-transparent mb-4"></div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">✨ Analyzing Your Answers...</h2>
          <p className="text-gray-600">Creating your personalized solution</p>
          <p className="text-gray-400 text-sm mt-4">This can take up to 30 seconds</p>
        </div>
      </div>
    );
  }

  if (!generatedCopy) return null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white p-4">
      <div className="max-w-4xl mx-auto pt-8 pb-16">
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">{generatedCopy.emoji}</div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">
            Your Moisture Type:
          </h1>
          <h2 className="text-3xl md:text-4xl font-bold text-pink-600 mb-4">
            {generatedCopy.moistureType}
          </h2>
          <p className="text-xl text-gray-600">
            {parseMarkdown(generatedCopy.hook)}
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">💭 Here's What's Happening...</h3>
          <div className="prose prose-lg max-w-none text-gray-700">
            {parseMarkdown(generatedCopy.analysis)}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">✨ Why This Bundle is Perfect For You</h3>
          <div className="prose prose-lg max-w-none text-gray-700">
            {parseMarkdown(generatedCopy.whyBundle)}
          </div>
        </div>

        <div className="bg-gradient-to-br from-pink-500 to-pink-600 rounded-2xl shadow-2xl p-8 mb-8 text-white">
          <div className="text-center mb-6">
            <p className="text-pink-100 text-sm font-semibold mb-2">👉 YOUR CUSTOM SOLUTION:</p>
            <h3 className="text-3xl md:text-4xl font-bold mb-2">{generatedCopy.bundle.name}</h3>
            <div className="flex items-center justify-center gap-4">
              <span className="text-3xl font-bold">{generatedCopy.bundle.price}</span>
            </div>
            <p className="text-pink-100 text-sm mt-2">💰 Save 25% • 🚚 Free Shipping • ✅ 30-Day Guarantee</p>
          </div>

          <div className="bg-white/10 backdrop-blur rounded-xl p-6 mb-6">
            <h4 className="font-bold text-xl mb-4">📦 What's Inside Your Kit:</h4>
            <div className="space-y-4">
              <div className="border-b border-white/20 pb-4">
                <p className="font-semibold text-lg mb-2">🌸 {generatedCopy.product1Name}</p>
                <p className="text-pink-50 text-sm">{parseMarkdown(generatedCopy.product1Why)}</p>
              </div>
              <div className="border-b border-white/20 pb-4">
                <p className="font-semibold text-lg mb-2">💊 {generatedCopy.product2Name}</p>
                <p className="text-pink-50 text-sm">{parseMarkdown(generatedCopy.product2Why)}</p>
              </div>
              <div>
                <p className="font-semibold text-lg mb-2">✨ {generatedCopy.product3Name}</p>
                <p className="text-pink-50 text-sm">{parseMarkdown(generatedCopy.product3Why)}</p>
              </div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur rounded-xl p-6 mb-6">
            <h4 className="font-bold text-xl mb-2">⏰ Your Timeline:</h4>
            <p className="text-pink-50">{parseMarkdown(generatedCopy.timeline)}</p>
          </div>

          <a
            href={generatedCopy.bundle.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full bg-white text-pink-600 font-bold py-4 px-8 rounded-full text-lg text-center hover:bg-pink-50 transition-all transform hover:scale-105 mb-4"
          >
            🌸 Yes! Send Me {generatedCopy.bundle.name} 🌸
          </a>
          
          <p className="text-center text-pink-100 text-sm">
            {parseMarkdown(generatedCopy.urgencyClose)}
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <div className="text-center mb-6">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              ✅ Our Iron-Clad 30-Day Guarantee
            </h3>
            <p className="text-gray-700 mb-4">
              Try {generatedCopy.bundle.name} for 30 days. If you don't feel juicier, more comfortable, and more confident...
            </p>
            <p className="text-xl font-bold text-pink-600 mb-4">
              💰 We'll refund every penny. No questions asked.
            </p>
            <p className="text-gray-600">
              You either get your moisture back... or you get your money back.
            </p>
          </div>
        </div>

        <div className="text-center">
          <a
            href={generatedCopy.bundle.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-pink-500 hover:bg-pink-600 text-white font-bold py-4 px-12 rounded-full text-xl transition-all transform hover:scale-105 shadow-lg"
          >
            🚀 Claim Your Discount Now →
          </a>
        </div>
      </div>
    </div>
  );
};

export default MoistureQuiz;