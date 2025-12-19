import React, { useState, useEffect, useMemo } from 'react';
import heartData from '../data/heart_disease.json';
import { Heart, Activity, Zap, Shield, Trophy, Brain, Info, AlertCircle } from 'lucide-react';

const HeartDetective = ({ onClose }) => {
    const [currentPatient, setCurrentPatient] = useState(null);
    const [score, setScore] = useState(0);
    const [streak, setStreak] = useState(0);
    const [highScore, setHighScore] = useState(0);
    const [feedback, setFeedback] = useState(null); // 'correct' | 'incorrect'
    const [showStats, setShowStats] = useState(false);
    const [specialization, setSpecialization] = useState('Junior Resident');

    const specializations = [
        { name: 'Junior Resident', threshold: 0 },
        { name: 'Cardiologist', threshold: 10 },
        { name: 'Heart Surgeon', threshold: 25 },
        { name: 'Neuro-Diagnostic Chief', threshold: 50 }
    ];

    useEffect(() => {
        generateNewPatient();
        const savedHighScore = localStorage.getItem('heartDetectiveHighScore');
        if (savedHighScore) setHighScore(parseInt(savedHighScore));
    }, []);

    useEffect(() => {
        const currentSpec = [...specializations].reverse().find(s => score >= s.threshold);
        if (currentSpec && currentSpec.name !== specialization) {
            setSpecialization(currentSpec.name);
        }
    }, [score]);

    const generateNewPatient = () => {
        const randomIndex = Math.floor(Math.random() * heartData.length);
        setCurrentPatient(heartData[randomIndex]);
        setFeedback(null);
    };

    const handleDiagnose = (prediction) => {
        if (feedback) return;

        const isPresence = currentPatient['Heart Disease'] === 'Presence';
        const isCorrect = (prediction === 'Presence' && isPresence) || (prediction === 'Absence' && !isPresence);

        if (isCorrect) {
            setFeedback('correct');
            setScore(s => s + 1);
            setStreak(s => s + 1);
            if (score + 1 > highScore) {
                setHighScore(score + 1);
                localStorage.setItem('heartDetectiveHighScore', (score + 1).toString());
            }
        } else {
            setFeedback('incorrect');
            setStreak(0);
        }

        setTimeout(() => {
            generateNewPatient();
        }, 1500);
    };

    if (!currentPatient) return null;

    return (
        <div className="game-overlay animate-fade-in">
            <div className="game-card">
                <header className="game-header">
                    <div className="game-stats">
                        <div className="game-stat-item">
                            <Trophy size={16} className="text-gold" />
                            <span>Score: {score}</span>
                        </div>
                        <div className="game-stat-item">
                            <Zap size={16} className="text-electric" />
                            <span>Streak: {streak}</span>
                        </div>
                    </div>
                    <div className="specialization-badge">
                        <Shield size={14} />
                        {specialization}
                    </div>
                    <button className="close-game" onClick={onClose}>&times;</button>
                </header>

                <div className="patient-profile">
                    <div className="profile-header">
                        <div className="patient-avatar">
                            <Heart className={`pulse-heart ${feedback === 'correct' ? 'heart-success' : feedback === 'incorrect' ? 'heart-error' : ''}`} />
                        </div>
                        <div className="profile-info">
                            <h3>Patient #{currentPatient.Age}{Math.floor(Math.random() * 1000)}</h3>
                            <p>{currentPatient.Sex === 1 ? 'Male' : 'Female'}, {currentPatient.Age} years old</p>
                        </div>
                    </div>

                    <div className="vital-metrics">
                        <div className="metric-box">
                            <div className="metric-label">BP</div>
                            <div className={`metric-value ${currentPatient.BP > 140 ? 'warning-glow' : ''}`}>
                                {currentPatient.BP} <small>mmHg</small>
                            </div>
                        </div>
                        <div className="metric-box">
                            <div className="metric-label">Cholesterol</div>
                            <div className={`metric-value ${currentPatient.Cholesterol > 240 ? 'warning-glow' : ''}`}>
                                {currentPatient.Cholesterol} <small>mg/dl</small>
                            </div>
                        </div>
                        <div className="metric-box">
                            <div className="metric-label">Max HR</div>
                            <div className={`metric-value ${currentPatient['Max HR'] < 100 ? 'warning-glow' : ''}`}>
                                {currentPatient['Max HR']} <small>bpm</small>
                            </div>
                        </div>
                    </div>

                    <div className="clinical-findings">
                        <div className="finding-item">
                            <Activity size={14} />
                            <span>Chest Pain Type: <strong>Level {currentPatient['Chest pain type']}</strong></span>
                        </div>
                        <div className="finding-item">
                            <Brain size={14} />
                            <span>EKG Results: <strong>Mode {currentPatient['EKG results']}</strong></span>
                        </div>
                        <div className="finding-item">
                            <Info size={14} />
                            <span>Thallium: <strong>Type {currentPatient.Thallium}</strong></span>
                        </div>
                    </div>
                </div>

                <div className="game-actions">
                    <button
                        className={`diagnose-btn absence-btn ${feedback === 'incorrect' && currentPatient['Heart Disease'] === 'Presence' ? 'reveal-wrong' : ''}`}
                        onClick={() => handleDiagnose('Absence')}
                        disabled={!!feedback}
                    >
                        Healthy (Absence)
                    </button>
                    <button
                        className={`diagnose-btn presence-btn ${feedback === 'incorrect' && currentPatient['Heart Disease'] === 'Absence' ? 'reveal-wrong' : ''}`}
                        onClick={() => handleDiagnose('Presence')}
                        disabled={!!feedback}
                    >
                        At Risk (Presence)
                    </button>
                </div>

                {feedback && (
                    <div className={`feedback-overlay ${feedback}`}>
                        {feedback === 'correct' ? (
                            <div className="feedback-content">
                                <Shield className="bounce" size={48} />
                                <h4>Correct Diagnosis!</h4>
                                <p>+1 Point • Keep it up</p>
                            </div>
                        ) : (
                            <div className="feedback-content">
                                <AlertCircle className="shake" size={48} />
                                <h4>Misdiagnosis</h4>
                                <p>Streak Reset • Review the data</p>
                            </div>
                        )}
                    </div>
                )}

                <footer className="game-footer">
                    <p>Analyzing real historical data to train your diagnostic intuition.</p>
                </footer>
            </div>
        </div>
    );
};

export default HeartDetective;
