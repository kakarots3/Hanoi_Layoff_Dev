import React, { useState, useEffect } from 'react';
import { audioManager } from './utils/audio';
import { Zap, Heart, DollarSign, Award, TrendingUp, Users, Code, Coffee, Clock, Target, Volume2, VolumeX } from 'lucide-react';

// Game Data - Scenarios for each week
const SCENARIOS = [
  {
    week: 1,
    title: "The First Week",
    description: "Bạn vừa bị lay off và có $5,000 tiết kiệm. Bạn có một ý tưởng SaaS tool cho developers. Bạn cần quyết định bước đi đầu tiên.",
    choices: [
      { text: "Làm freelance ngay để kiếm thêm tiền", impact: { money: 1500, health: -10, energy: -15, ethics: 0, productProgress: 0, quality: 0 } },
      { text: "Focus 100% vào xây dựng MVP", impact: { money: -800, health: -5, energy: -10, ethics: 10, productProgress: 15, quality: 10 } },
      { text: "Nghiên cứu thị trường và customer discovery", impact: { money: -300, health: 0, energy: -5, ethics: 5, productProgress: 5, quality: 5, customers: 1 } },
      { text: "Tìm co-founder để chia sẻ gánh nặng", impact: { money: 0, health: 5, energy: 10, ethics: 5, productProgress: 10, quality: 5 } }
    ]
  },
  {
    week: 2,
    title: "Tech Stack Decision",
    description: "Bạn cần chọn tech stack. Một framework mới nổi rất hot nhưng bạn chưa quen. Framework cũ thì bạn master nhưng đã outdated.",
    choices: [
      { text: "Dùng tech stack quen thuộc (PHP + jQuery)", impact: { money: 0, health: 0, energy: 5, ethics: 0, productProgress: 20, quality: -5 } },
      { text: "Học framework mới (React + Next.js)", impact: { money: -200, health: -15, energy: -20, ethics: 5, productProgress: 5, quality: 15 } },
      { text: "Thuê freelancer code theo tech mới", impact: { money: -1500, health: 0, energy: 10, ethics: -5, productProgress: 15, quality: 10 } },
      { text: "Mix cả hai: backend cũ, frontend mới", impact: { money: -100, health: -5, energy: -10, ethics: 0, productProgress: 12, quality: 5 } }
    ]
  },
  {
    week: 3,
    title: "First Potential Customer",
    description: "Một startup nhỏ quan tâm đến sản phẩm của bạn, nhưng họ cần custom features. Bạn chưa có MVP hoàn chỉnh.",
    choices: [
      { text: "Over-promise và nhận deal ngay", impact: { money: 2000, health: -10, energy: -15, ethics: -20, productProgress: 5, quality: -10, customers: 1, satisfaction: -15 } },
      { text: "Từ chối lịch sự, focus vào MVP", impact: { money: 0, health: 0, energy: 0, ethics: 10, productProgress: 18, quality: 10 } },
      { text: "Chào giá cao hơn cho custom work", impact: { money: 3500, health: -20, energy: -25, ethics: 5, productProgress: -5, quality: 0, customers: 1, satisfaction: 10 } },
      { text: "Offer beta version miễn phí để lấy feedback", impact: { money: 0, health: -5, energy: -10, ethics: 15, productProgress: 10, quality: 8, customers: 1, satisfaction: 20 } }
    ]
  },
  {
    week: 4,
    title: "Health Warning",
    description: "Bạn đã làm việc 80 giờ/tuần trong 3 tuần. Mắt mờ, đau lưng, stress. Tiền còn $" + (5000 - 1500) + " và MVP chưa xong.",
    choices: [
      { text: "Nghỉ ngơi 1 tuần, đi du lịch ngắn", impact: { money: -500, health: 40, energy: 50, ethics: 0, productProgress: 0, quality: 0 } },
      { text: "Tiếp tục grind, uống thêm coffee", impact: { money: -50, health: -25, energy: -20, ethics: -5, productProgress: 25, quality: -5 } },
      { text: "Work smart hơn: 6 giờ/ngày focused", impact: { money: -200, health: 15, energy: 10, ethics: 5, productProgress: 15, quality: 12 } },
      { text: "Tìm part-time job ổn định", impact: { money: 1800, health: -15, energy: -20, ethics: 0, productProgress: 5, quality: 0 } }
    ]
  },
  {
    week: 5,
    title: "The Freelance Dilemma",
    description: "Một công ty offer $3,000 cho freelance project 2 tuần. Nhưng bạn đang có momentum với sản phẩm và một demo meeting sắp tới.",
    choices: [
      { text: "Nhận job, hoãn demo", impact: { money: 3000, health: -10, energy: -20, ethics: 0, productProgress: -5, quality: 0 } },
      { text: "Từ chối, focus 100% vào demo", impact: { money: 0, health: -5, energy: -10, ethics: 5, productProgress: 20, quality: 15, customers: 1 } },
      { text: "Thử làm cả hai (all-nighter mode)", impact: { money: 3000, health: -30, energy: -40, ethics: -5, productProgress: 10, quality: -10 } },
      { text: "Negotiate part-time freelance", impact: { money: 1500, health: -12, energy: -15, ethics: 0, productProgress: 12, quality: 5 } }
    ]
  },
  {
    week: 6,
    title: "MVP Complete!",
    description: "MVP đã xong! Nhưng còn nhiều bugs và UI xấu. Bạn có thể launch sớm hoặc polish thêm. Tiền đang cạn.",
    choices: [
      { text: "Launch ngay, fix bugs sau", impact: { money: 0, health: -5, energy: -10, ethics: -10, productProgress: 5, quality: -15, customers: 2, satisfaction: -20 } },
      { text: "Polish thêm 2 tuần nữa", impact: { money: -800, health: -10, energy: -15, ethics: 10, productProgress: 10, quality: 25 } },
      { text: "Làm freelance để có tiền polish", impact: { money: 2000, health: -15, energy: -25, ethics: 0, productProgress: 5, quality: 10 } },
      { text: "Launch beta cho early adopters", impact: { money: 500, health: -5, energy: -8, ethics: 8, productProgress: 8, quality: 5, customers: 3, satisfaction: 15 } }
    ]
  },
  {
    week: 7,
    title: "Competitor Appears",
    description: "Một competitor lớn vừa launch sản phẩm tương tự với budget khủng. Họ có marketing mạnh và tính năng nhiều hơn.",
    choices: [
      { text: "Panic và pivot sang idea mới", impact: { money: -500, health: -20, energy: -25, ethics: -10, productProgress: -30, quality: -20 } },
      { text: "Double down vào niche market", impact: { money: -300, health: -5, energy: -10, ethics: 10, productProgress: 15, quality: 15, customers: 2, satisfaction: 10 } },
      { text: "Copy các features tốt của họ", impact: { money: 0, health: -10, energy: -15, ethics: -15, productProgress: 10, quality: 5 } },
      { text: "Focus vào customer service tốt hơn", impact: { money: -200, health: 0, energy: -5, ethics: 15, productProgress: 5, quality: 10, customers: 2, satisfaction: 25 } }
    ]
  },
  {
    week: 8,
    title: "First Revenue!",
    description: "Bạn có 3 paying customers, tổng $800/tháng! Nhưng một customer complain về bug nghiêm trọng. Tiền trong tài khoản còn rất ít.",
    choices: [
      { text: "Fix bug ngay lập tức", impact: { money: 800, health: -15, energy: -20, ethics: 15, productProgress: 0, quality: 15, satisfaction: 30 } },
      { text: "Hứa sẽ fix nhưng làm features mới trước", impact: { money: 800, health: -5, energy: -10, ethics: -15, productProgress: 15, quality: -10, satisfaction: -15 } },
      { text: "Offer refund cho customer đó", impact: { money: 500, health: 0, energy: -5, ethics: 10, productProgress: 10, quality: 5, customers: -1, satisfaction: 10 } },
      { text: "Outsource bug fix để tiết kiệm thời gian", impact: { money: 300, health: -5, energy: 0, ethics: 5, productProgress: 10, quality: 10, satisfaction: 20 } }
    ]
  },
  {
    week: 9,
    title: "Scaling Challenges",
    description: "User base tăng gấp đôi! Server bắt đầu chậm và chi phí tăng. Bạn cần quyết định về infrastructure.",
    choices: [
      { text: "Nâng cấp server đắt tiền", impact: { money: -1200, health: -5, energy: -10, ethics: 5, productProgress: 5, quality: 15, satisfaction: 20 } },
      { text: "Optimize code thay vì nâng server", impact: { money: 0, health: -20, energy: -25, ethics: 10, productProgress: 0, quality: 20, satisfaction: 15 } },
      { text: "Tăng giá để giảm số user", impact: { money: 1500, health: 0, energy: 0, ethics: -10, productProgress: 0, quality: 0, customers: -2, satisfaction: -25 } },
      { text: "Find investor để có capital", impact: { money: 5000, health: -10, energy: -20, ethics: -5, productProgress: 10, quality: 10 } }
    ]
  },
  {
    week: 10,
    title: "Burnout Warning",
    description: "Bạn cảm thấy kiệt sức. 10 tuần làm việc không ngừng nghỉ. Bạn có 8 customers nhưng vẫn chưa profitable. Sức khỏe giảm mạnh.",
    choices: [
      { text: "Nghỉ ngơi hoàn toàn 1 tuần", impact: { money: -300, health: 45, energy: 50, ethics: 0, productProgress: 0, quality: 0 } },
      { text: "Bán startup cho competitor", impact: { money: 8000, health: 20, energy: 20, ethics: -20, productProgress: 0, quality: 0, customers: 0 } },
      { text: "Thuê người giúp việc (VA/support)", impact: { money: -600, health: 15, energy: 20, ethics: 5, productProgress: 8, quality: 5, satisfaction: 15 } },
      { text: "Push through, chỉ còn 2 tuần!", impact: { money: 0, health: -30, energy: -35, ethics: -5, productProgress: 15, quality: 10 } }
    ]
  },
  {
    week: 11,
    title: "Make or Break",
    description: "Tuần áp chót. Bạn có cơ hội pitch cho một angel investor hoặc focus vào organic growth. Quyết định này sẽ định hình tương lai.",
    choices: [
      { text: "Chuẩn bị pitch deck cho investor", impact: { money: -300, health: -15, energy: -20, ethics: 0, productProgress: 5, quality: 5 } },
      { text: "Focus vào content marketing organic", impact: { money: -200, health: -5, energy: -10, ethics: 10, productProgress: 10, quality: 10, customers: 3, satisfaction: 20 } },
      { text: "Run paid ads aggressively", impact: { money: -1500, health: -10, energy: -15, ethics: 0, productProgress: 5, quality: 0, customers: 5, satisfaction: 10 } },
      { text: "Build in public strategy trên Twitter", impact: { money: 0, health: -8, energy: -12, ethics: 12, productProgress: 8, quality: 8, customers: 4, satisfaction: 15 } }
    ]
  },
  {
    week: 12,
    title: "The Final Week",
    description: "Tuần cuối cùng! Đây là lúc để tổng kết và quyết định bước đi tiếp theo. Bạn đã đi được một chặng đường dài.",
    choices: [
      { text: "Continue building và scaling", impact: { money: 1000, health: -10, energy: -15, ethics: 10, productProgress: 15, quality: 15, customers: 3, satisfaction: 20 } },
      { text: "Pivot sang model mới dựa trên learning", impact: { money: 0, health: -15, energy: -20, ethics: 5, productProgress: 10, quality: 10, customers: 2, satisfaction: 10 } },
      { text: "Consolidate và improve existing product", impact: { money: 500, health: 5, energy: 0, ethics: 15, productProgress: 10, quality: 25, satisfaction: 25 } },
      { text: "Prepare for Series A với traction hiện tại", impact: { money: 2000, health: -12, energy: -18, ethics: 8, productProgress: 12, quality: 12, customers: 5, satisfaction: 18 } }
    ]
  }
];

import imgIntro from './assets/images/intro_hanoi_pixel_1769443243981.png';
import imgWeek1 from './assets/images/week_01_startup_room_1769443371074.png';
import imgWeek2 from './assets/images/week_02_tech_choice_cafe_1769443391792.png';
import imgWeek3 from './assets/images/week_03_customer_call_street_1769443417094.png';
import imgWeek4 from './assets/images/week_04_health_warning_store_1769443440664.png';
import imgWeek5 from './assets/images/week_05_freelance_cafe_1769443477098.png';
import imgWeek6 from './assets/images/week_06_mvp_launch_rooftop_1769443497140.png';
import imgWeek7 from './assets/images/week_07_competitor_shadow_1769443518370.png';
import imgWeek8 from './assets/images/week_08_revenue_bug_traffic_1769443543621.png';
import imgWeek9 from './assets/images/week_09_scaling_wires_1769443576109.png';
import imgWeek10 from './assets/images/week_10_burnout_bedroom_1769443597553.png';
import imgWeek11 from './assets/images/week_11_pitch_meeting_1769443618890.png';
import imgWeek12 from './assets/images/week_12_final_bridge_1769443643035.png';
import imgFailure from './assets/images/ending_failure_rain_1769443674765.png';
import imgSuccess from './assets/images/ending_success_bia_hoi_1769443701767.png';

const GAME_IMAGES = {
  intro: imgIntro,
  week1: imgWeek1,
  week2: imgWeek2,
  week3: imgWeek3,
  week4: imgWeek4,
  week5: imgWeek5,
  week6: imgWeek6,
  week7: imgWeek7,
  week8: imgWeek8,
  week9: imgWeek9,
  week10: imgWeek10,
  week11: imgWeek11,
  week12: imgWeek12,
  failure: imgFailure,
  success: imgSuccess
};

const StartupGame = () => {
  // Game State
  const [gameState, setGameState] = useState('intro'); // intro, tutorial, playing, result, ending
  const [currentWeek, setCurrentWeek] = useState(0);
  const [stats, setStats] = useState({
    money: 5000,
    health: 100,
    energy: 100,
    ethics: 100
  });
  const [product, setProduct] = useState({
    completion: 0,
    quality: 0
  });
  const [customers, setCustomers] = useState({
    count: 0,
    satisfaction: 50,
    revenue: 0
  });
  const [showingResult, setShowingResult] = useState(false);
  const [lastImpact, setLastImpact] = useState(null);
  const [isMuted, setIsMuted] = useState(false);

  // Initialize Audio
  useEffect(() => {
    // Only init if user interacts to respect autoplay policy
    const handleInteraction = () => {
      try {
        audioManager.init();
      } catch (e) {
        console.error("Audio init failed", e);
      }
      window.removeEventListener('click', handleInteraction);
    };
    window.addEventListener('click', handleInteraction);
    return () => window.removeEventListener('click', handleInteraction);
  }, []);

  const toggleSound = () => {
    try {
      const muted = audioManager.toggleMute();
      setIsMuted(muted);
    } catch (e) {
      console.error("Audio toggle failed", e);
    }
  };
  useEffect(() => {
    if (gameState === 'playing') {
      if (stats.money <= 0 || stats.health <= 0) {
        setGameState('gameOver');
      }
    }
  }, [stats, gameState]);



  const startGame = () => {
    setGameState('tutorial');
    audioManager.playClick();
    audioManager.startBGM();
  };

  const startPlaying = () => {
    setGameState('playing');
    setCurrentWeek(0);
    audioManager.playClick();
  };

  // Handle decision
  const makeDecision = (choice, choiceIndex) => {
    const impact = choice.impact;
    setLastImpact(impact);

    // Update stats
    setStats(prev => ({
      money: Math.max(0, prev.money + impact.money),
      health: Math.max(0, Math.min(100, prev.health + impact.health)),
      energy: Math.max(0, Math.min(100, prev.energy + impact.energy)),
      ethics: Math.max(0, Math.min(100, prev.ethics + impact.ethics))
    }));

    // Update product
    setProduct(prev => ({
      completion: Math.max(0, Math.min(100, prev.completion + (impact.productProgress || 0))),
      quality: Math.max(0, Math.min(100, prev.quality + (impact.quality || 0)))
    }));

    // Update customers
    if (impact.customers !== undefined || impact.satisfaction !== undefined) {
      setCustomers(prev => ({
        count: Math.max(0, prev.count + (impact.customers || 0)),
        satisfaction: Math.max(0, Math.min(100, prev.satisfaction + (impact.satisfaction || 0))),
        revenue: prev.count * 300 // Example revenue calculation
      }));
    }

    setShowingResult(true);
  };

  const nextWeek = () => {
    setShowingResult(false);

    if (currentWeek >= 11) {
      setGameState('ending');
    } else {
      setCurrentWeek(prev => prev + 1);
    }
  };

  // Calculate success rate
  const calculateSuccess = () => {
    const financialScore = Math.min(100, (stats.money / 5000) * 100);
    const productScore = (product.completion * 0.6) + (product.quality * 0.4);
    const customerScore = Math.min(100, (customers.count * 10) + (customers.satisfaction * 0.3) + (customers.revenue / 100));
    const wellbeingScore = (stats.health * 0.4) + (stats.energy * 0.3) + (stats.ethics * 0.3);

    const successRate = (financialScore * 0.25) + (productScore * 0.3) + (customerScore * 0.25) + (wellbeingScore * 0.2);

    return {
      total: Math.round(successRate),
      financial: Math.round(financialScore),
      product: Math.round(productScore),
      customer: Math.round(customerScore),
      wellbeing: Math.round(wellbeingScore)
    };
  };

  const playAgain = () => {
    setGameState('intro');
    setCurrentWeek(0);
    setStats({ money: 5000, health: 100, energy: 100, ethics: 100 });
    setProduct({ completion: 0, quality: 0 });
    setCustomers({ count: 0, satisfaction: 50, revenue: 0 });
    setShowingResult(false);
    setLastImpact(null);
  };

  // Render functions for each screen
  const renderIntro = () => (
    <div className="screen intro-screen">
      <div className="glitch-container">
        <h1 className="game-title glitch" data-text="LAYOFF → STARTUP">LAYOFF → STARTUP</h1>
      </div>
      <p className="tagline">Developer's 12-Week Journey to Independence</p>
      <div className="intro-content">
        <p className="intro-text">
          Bạn là một developer tài năng vừa bị lay off.<br />
          Với $5,000 tiết kiệm và một ý tưởng startup trong đầu,<br />
          bạn có 12 tuần để biến ước mơ thành hiện thực.
        </p>
        <div className="warning-box">
          <Zap className="warning-icon" />
          <p>Cảnh báo: Mỗi quyết định ảnh hưởng đến Health, Energy, Money, và Ethics.</p>
        </div>
      </div>
      <button className="cta-button" onClick={startGame}>
        <Code size={20} />
        BEGIN JOURNEY
      </button>
    </div>
  );

  const renderTutorial = () => (
    <div className="screen tutorial-screen">
      <h2 className="section-title">// Tutorial: How to Survive</h2>
      <div className="tutorial-grid">
        <div className="stat-card">
          <DollarSign className="stat-icon money" />
          <h3>Money</h3>
          <p>Tiền để sống và develop sản phẩm. $0 = Game Over!</p>
        </div>
        <div className="stat-card">
          <Heart className="stat-icon health" />
          <h3>Health</h3>
          <p>Sức khỏe thể chất. 0% = Burnout = Game Over!</p>
        </div>
        <div className="stat-card">
          <Zap className="stat-icon energy" />
          <h3>Energy</h3>
          <p>Năng lượng tinh thần. Ảnh hưởng hiệu suất làm việc.</p>
        </div>
        <div className="stat-card">
          <Award className="stat-icon ethics" />
          <h3>Ethics</h3>
          <p>Đạo đức nghề nghiệp. Quyết định uy tín và long-term success.</p>
        </div>
      </div>
      <div className="tutorial-info">
        <h3>Mục tiêu:</h3>
        <ul>
          <li>Sống sót qua 12 tuần</li>
          <li>Develop sản phẩm</li>
          <li>Tìm customers</li>
          <li>Success Rate {'>'} 30% để thắng</li>
        </ul>
      </div>
      <button className="cta-button" onClick={startPlaying}>
        <TrendingUp size={20} />
        START WEEK 1
      </button>
    </div>
  );

  const renderPlaying = () => {
    const scenario = SCENARIOS[currentWeek];
    const currentImage = GAME_IMAGES[`week${currentWeek + 1}`];


    // Safety check for missing scenario
    if (!scenario) {
      console.error(`Missing scenario for week: ${currentWeek}`);
      return (
        <div className="screen error-screen" style={{ textAlign: 'center', padding: '2rem' }}>
          <h2 style={{ color: 'red' }}>Error: Scenario not found</h2>
          <p>Week: {currentWeek + 1}</p>
          <button className="cta-button" onClick={() => window.location.reload()}>Reload Game</button>
        </div>
      );
    }

    if (showingResult) {
      return (
        <div className="screen result-screen">
          <h2 className="section-title">// Week {currentWeek + 1} Results</h2>
          <div className="result-container">
            <div className="impact-display">
              <h3>Impact:</h3>
              <div className="impact-grid">
                {lastImpact.money !== 0 && (
                  <div className={`impact-item ${lastImpact.money > 0 ? 'positive' : 'negative'}`}>
                    <DollarSign size={20} />
                    <span>{lastImpact.money > 0 ? '+' : ''}{lastImpact.money}</span>
                  </div>
                )}
                {lastImpact.health !== 0 && (
                  <div className={`impact-item ${lastImpact.health > 0 ? 'positive' : 'negative'}`}>
                    <Heart size={20} />
                    <span>{lastImpact.health > 0 ? '+' : ''}{lastImpact.health}%</span>
                  </div>
                )}
                {lastImpact.energy !== 0 && (
                  <div className={`impact-item ${lastImpact.energy > 0 ? 'positive' : 'negative'}`}>
                    <Zap size={20} />
                    <span>{lastImpact.energy > 0 ? '+' : ''}{lastImpact.energy}%</span>
                  </div>
                )}
                {lastImpact.ethics !== 0 && (
                  <div className={`impact-item ${lastImpact.ethics > 0 ? 'positive' : 'negative'}`}>
                    <Award size={20} />
                    <span>{lastImpact.ethics > 0 ? '+' : ''}{lastImpact.ethics}%</span>
                  </div>
                )}
                {lastImpact.productProgress && (
                  <div className="impact-item positive">
                    <Code size={20} />
                    <span>+{lastImpact.productProgress}% Progress</span>
                  </div>
                )}
                {lastImpact.customers && (
                  <div className={`impact-item ${lastImpact.customers > 0 ? 'positive' : 'negative'}`}>
                    <Users size={20} />
                    <span>{lastImpact.customers > 0 ? '+' : ''}{lastImpact.customers} Customer</span>
                  </div>
                )}
              </div>
            </div>
          </div>
          <button className="cta-button" onClick={nextWeek}>
            <Clock size={20} />
            CONTINUE TO WEEK {currentWeek + 2}
          </button>
        </div>
      );
    }

    return (
      <div className="screen playing-screen">
        <div className="game-header">
          <div className="week-display">
            <Clock size={24} />
            <span>Week {currentWeek + 1} / 12</span>
          </div>
          <div className="stats-bar">
            <div className="stat-mini">
              <DollarSign size={18} />
              <span className="money">${stats.money}</span>
            </div>
            <div className="stat-mini">
              <Heart size={18} />
              <span className="health">{stats.health}%</span>
            </div>
            <div className="stat-mini">
              <Zap size={18} />
              <span className="energy">{stats.energy}%</span>
            </div>
            <div className="stat-mini">
              <Award size={18} />
              <span className="ethics">{stats.ethics}%</span>
            </div>
          </div>
        </div>

        <div className="progress-section">
          <div className="progress-item">
            <div className="progress-label">
              <Code size={16} />
              <span>Product: {product.completion}%</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${product.completion}%` }}></div>
            </div>
          </div>
          <div className="progress-item">
            <div className="progress-label">
              <Target size={16} />
              <span>Quality: {product.quality}%</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill quality" style={{ width: `${product.quality}%` }}></div>
            </div>
          </div>
          <div className="progress-item">
            <div className="progress-label">
              <Users size={16} />
              <span>Customers: {customers.count}</span>
            </div>
          </div>
        </div>

        <div className="scenario-container">
          <h2 className="scenario-title">{scenario.title}</h2>
          {currentImage && <img src={currentImage} alt={`Scenario Week ${currentWeek + 1}`} className="scene-image" />}
          <p className="scenario-description">{scenario.description}</p>

          <div className="choices-grid">
            {scenario.choices.map((choice, index) => (
              <button
                key={index}
                className="choice-button"
                onClick={() => {
                  audioManager.playClick();
                  makeDecision(choice, index);
                }}
                onMouseEnter={() => audioManager.playHover()}
              >
                <span className="choice-label">{String.fromCharCode(65 + index)}.</span>
                <span className="choice-text">{choice.text}</span>
                <div className="choice-preview">
                  {choice.impact.money !== 0 && <span className={choice.impact.money > 0 ? 'positive' : 'negative'}>💰 {choice.impact.money > 0 ? '+' : ''}{choice.impact.money}</span>}
                  {choice.impact.health !== 0 && <span className={choice.impact.health > 0 ? 'positive' : 'negative'}>❤️ {choice.impact.health > 0 ? '+' : ''}{choice.impact.health}%</span>}
                  {choice.impact.energy !== 0 && <span className={choice.impact.energy > 0 ? 'positive' : 'negative'}>⚡ {choice.impact.energy > 0 ? '+' : ''}{choice.impact.energy}%</span>}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div >
    );
  };

  const renderGameOver = () => {
    return (
      <div className="screen gameover-screen">
        <div className="gameover-content">
          <h1 className="gameover-title">GAME OVER</h1>
          <img src={GAME_IMAGES.failure} alt="Game Over" className="scene-image" />
          <div className="gameover-reason">
            {stats.money <= 0 && (
              <>
                <DollarSign size={48} />
                <p>Bạn đã hết tiền! Không thể tiếp tục startup nữa.<br />Bạn phải quay lại tìm công việc fulltime.</p>
              </>
            )}
            {stats.health <= 0 && (
              <>
                <Heart size={48} />
                <p>Sức khỏe của bạn suy kiệt hoàn toàn!<br />Bạn phải nghỉ ngơi và recover. Startup journey tạm dừng.</p>
              </>
            )}
          </div>
          <div className="gameover-stats">
            <h3>Stats khi kết thúc:</h3>
            <div className="final-stats">
              <p>💰 Money: ${stats.money}</p>
              <p>❤️ Health: {stats.health}%</p>
              <p>⚡ Energy: {stats.energy}%</p>
              <p>✨ Ethics: {stats.ethics}%</p>
              <p>📦 Product: {product.completion}%</p>
              <p>👥 Customers: {customers.count}</p>
              <p>🗓️ Weeks survived: {currentWeek + 1} / 12</p>
            </div>
          </div>
        </div>
        <button className="cta-button" onClick={() => {
          audioManager.playClick();
          playAgain();
        }}>
          <Coffee size={20} />
          TRY AGAIN
        </button>
      </div>
    );
  };

  const renderEnding = () => {
    const success = calculateSuccess();
    let resultLevel = 'failure';
    let resultTitle = '❌ STARTUP THẤT BẠI';
    let resultMessage = 'Startup không thành công. Bạn cần tìm việc làm lại và học hỏi từ những sai lầm.';
    let endingImage = GAME_IMAGES.failure;

    if (success.total >= 70) {
      resultLevel = 'excellent';
      resultTitle = '🎉 THÀNH CÔNG RỰC RỠ!';
      resultMessage = 'Startup của bạn đã khởi đầu vững chắc! Sản phẩm chất lượng, khách hàng hài lòng, và bạn vẫn giữ được sức khỏe. Tương lai rất sáng!';
      endingImage = GAME_IMAGES.success;
    } else if (success.total >= 50) {
      resultLevel = 'success';
      resultTitle = '✅ THÀNH CÔNG';
      resultMessage = 'Bạn đã vượt qua thử thách! Dù có những khó khăn, startup của bạn có tiềm năng phát triển.';
      endingImage = GAME_IMAGES.success;
    } else if (success.total >= 30) {
      resultLevel = 'limited';
      resultTitle = '⚠️ THÀNH CÔNG GIỚI HẠN';
      resultMessage = 'Bạn đã survive, nhưng con đường phía trước còn nhiều thử thách. Cần cải thiện nhiều khía cạnh.';
      endingImage = GAME_IMAGES.success;
    }

    return (
      <div className="screen ending-screen">
        <div className={`ending-badge ${resultLevel}`}>
          <h1 className="ending-title">{resultTitle}</h1>
          <div className="success-rate">
            <div className="success-circle">
              <span className="success-number">{success.total}%</span>
              <span className="success-label">Success Rate</span>
            </div>
          </div>
        </div>

        <p className="ending-message">{resultMessage}</p>

        <div className="score-breakdown">
          <h3>Score Breakdown:</h3>
          <div className="breakdown-grid">
            <div className="breakdown-item">
              <span className="breakdown-label">💰 Financial</span>
              <div className="breakdown-bar">
                <div className="breakdown-fill" style={{ width: `${success.financial}%` }}></div>
              </div>
              <span className="breakdown-value">{success.financial}%</span>
            </div>
            <div className="breakdown-item">
              <span className="breakdown-label">📦 Product</span>
              <div className="breakdown-bar">
                <div className="breakdown-fill" style={{ width: `${success.product}%` }}></div>
              </div>
              <span className="breakdown-value">{success.product}%</span>
            </div>
            <div className="breakdown-item">
              <span className="breakdown-label">👥 Customer</span>
              <div className="breakdown-bar">
                <div className="breakdown-fill" style={{ width: `${success.customer}%` }}></div>
              </div>
              <span className="breakdown-value">{success.customer}%</span>
            </div>
            <div className="breakdown-item">
              <span className="breakdown-label">❤️ Wellbeing</span>
              <div className="breakdown-bar">
                <div className="breakdown-fill" style={{ width: `${success.wellbeing}%` }}></div>
              </div>
              <span className="breakdown-value">{success.wellbeing}%</span>
            </div>
          </div>
        </div>

        <div className="final-stats-summary">
          <h3>Final Stats:</h3>
          <div className="stats-grid">
            <div className="stat-box"><DollarSign size={20} /> ${stats.money}</div>
            <div className="stat-box"><Heart size={20} /> {stats.health}%</div>
            <div className="stat-box"><Zap size={20} /> {stats.energy}%</div>
            <div className="stat-box"><Award size={20} /> {stats.ethics}%</div>
            <div className="stat-box"><Code size={20} /> Product: {product.completion}%</div>
            <div className="stat-box"><Target size={20} /> Quality: {product.quality}%</div>
            <div className="stat-box"><Users size={20} /> {customers.count} Customers</div>
            <div className="stat-box"><Coffee size={20} /> ${customers.revenue} Revenue</div>
          </div>
        </div>

        <button className="cta-button" onClick={playAgain}>
          <Coffee size={20} />
          PLAY AGAIN
        </button>
      </div>
    );
  };

  // Audio Triggers based on Game State (Placed here to access calculateSuccess)
  useEffect(() => {
    if (gameState === 'gameOver') {
      try {
        audioManager.stopBGM();
        audioManager.playFailure();
      } catch (e) { console.error("Audio error", e) }
    } else if (gameState === 'ending') {
      try {
        audioManager.stopBGM();
        const success = calculateSuccess();
        if (success.total >= 50) {
          audioManager.playSuccess();
        } else {
          audioManager.playFailure();
        }
      } catch (e) { console.error("Audio error", e) }
    }
  }, [gameState]);

  return (
    <div className="game-container-wrapper">
      <div className="scanline"></div>

      {/* Mute Button */}
      <button
        onClick={toggleSound}
        className="mute-button"
        style={{
          position: 'absolute',
          top: '20px',
          right: '20px',
          background: 'transparent',
          border: 'none',
          color: '#00ffff',
          cursor: 'pointer',
          zIndex: 100
        }}
      >
        {isMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
      </button>

      <div className="game-container">
        {gameState === 'intro' && renderIntro()}
        {gameState === 'tutorial' && renderTutorial()}
        {gameState === 'playing' && renderPlaying()}
        {gameState === 'gameOver' && renderGameOver()}
        {gameState === 'ending' && renderEnding()}
      </div>
    </div>
  );
};

export default StartupGame;
