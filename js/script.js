// Progress Tracker avec localStorage
        function chargerProgression() {
            const data = localStorage.getItem('progressionExercicesHTML5');
            return data ? JSON.parse(data) : {};
        }

        function sauvegarderProgression(progression) {
            localStorage.setItem('progressionExercicesHTML5', JSON.stringify(progression));
        }

        function mettreAJourAffichage() {
            const progression = chargerProgression();
            const total = 12;
            let completes = 0;

            document.querySelectorAll('.progress-item').forEach(item => {
                const exercice = item.dataset.exercise;
                if (progression[exercice]) {
                    item.classList.add('completed');
                    completes++;
                }
            });

            const pourcentage = Math.round((completes / total) * 100);
            document.getElementById('progressPercentage').textContent = pourcentage + '%';
        }

        // Toggle progression
        document.querySelectorAll('.progress-item').forEach(item => {
            item.addEventListener('click', function() {
                const exercice = this.dataset.exercise;
                const progression = chargerProgression();
                
                if (progression[exercice]) {
                    delete progression[exercice];
                    this.classList.remove('completed');
                } else {
                    progression[exercice] = true;
                    this.classList.add('completed');
                }
                
                sauvegarderProgression(progression);
                mettreAJourAffichage();
            });
        });

        // Initialisation
        window.addEventListener('DOMContentLoaded', () => {
            mettreAJourAffichage();
            
            // Easter egg console
            console.log('%c🚀 Exercices HTML5 - MODE 83', 'color: #e34c26; font-size: 24px; font-weight: bold;');
            console.log('%c10 exercices + 2 mini-projets pour devenir un expert HTML5 ! 💪', 'color: #22c55e; font-size: 16px;');
            console.log('%cBon courage ! 🎯', 'color: #3b82f6; font-size: 14px;');
        });

        // Impression
        window.addEventListener('beforeprint', () => {
            document.querySelectorAll('.hint-box').forEach(hint => {
                hint.classList.add('active');
            });
        });


        // === BOUTON RETOUR EN HAUT AVEC SON D'ASCENSEUR ===

class ElevatorButton {
    constructor() {
        this.button = document.getElementById('backToTop');
        this.floorDisplay = document.querySelector('.floor-number');
        this.audioContext = null;
        this.isScrolling = false;
        
        this.init();
    }
    
    init() {
        // Créer le contexte audio (nécessite une interaction utilisateur)
        document.addEventListener('click', () => {
            if (!this.audioContext) {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            }
        }, { once: true });
        
        // Afficher/masquer le bouton selon le scroll
        window.addEventListener('scroll', () => this.toggleButton());
        
        // Clic sur le bouton
        this.button.addEventListener('click', () => this.scrollToTop());
        
        // Mettre à jour l'étage pendant le scroll
        window.addEventListener('scroll', () => this.updateFloor());
    }
    
    toggleButton() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        if (scrollTop > 300) {
            this.button.classList.add('visible');
        } else {
            this.button.classList.remove('visible');
        }
    }
    
    updateFloor() {
        if (this.isScrolling) return;
        
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const floor = Math.round((1 - (scrollTop / scrollHeight)) * 10);
        
        if (this.floorDisplay) {
            this.floorDisplay.textContent = floor;
        }
    }
    
    async scrollToTop() {
        if (this.isScrolling) return;
        
        this.isScrolling = true;
        this.button.classList.add('moving');
        
        // Jouer le son d'ascenseur
        this.playElevatorSound();
        
        // Calculer la durée basée sur la distance
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const duration = Math.min(1500, scrollTop / 2); // Max 1.5 secondes
        
        // Animation du compteur d'étages
        this.animateFloorCounter(duration);
        
        // Scroll fluide vers le haut
        await this.smoothScrollTo(0, duration);
        
        this.button.classList.remove('moving');
        this.isScrolling = false;
    }
    
    smoothScrollTo(targetPosition, duration) {
        return new Promise((resolve) => {
            const startPosition = window.pageYOffset;
            const distance = targetPosition - startPosition;
            const startTime = performance.now();
            
            const animation = (currentTime) => {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                
                // Easing function (ease-in-out)
                const easeProgress = progress < 0.5
                    ? 2 * progress * progress
                    : 1 - Math.pow(-2 * progress + 2, 2) / 2;
                
                window.scrollTo(0, startPosition + (distance * easeProgress));
                
                if (progress < 1) {
                    requestAnimationFrame(animation);
                } else {
                    resolve();
                }
            };
            
            requestAnimationFrame(animation);
        });
    }
    
    animateFloorCounter(duration) {
        const startFloor = parseInt(this.floorDisplay.textContent);
        const targetFloor = 10;
        const startTime = performance.now();
        
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            const currentFloor = Math.round(startFloor + (targetFloor - startFloor) * progress);
            this.floorDisplay.textContent = currentFloor;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);
    }
    
    playElevatorSound() {
        if (!this.audioContext) return;
        
        // Son d'ascenseur synthétisé
        const now = this.audioContext.currentTime;
        const duration = 1.5;
        
        // Oscillateur principal (moteur)
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(220, now);
        oscillator.frequency.exponentialRampToValueAtTime(440, now + duration);
        
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(0.15, now + 0.1);
        gainNode.gain.exponentialRampToValueAtTime(0.05, now + duration - 0.2);
        gainNode.gain.linearRampToValueAtTime(0, now + duration);
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.start(now);
        oscillator.stop(now + duration);
        
        // Bruit de fond (mécanisme)
        const noiseBuffer = this.createNoiseBuffer(duration);
        const noiseSource = this.audioContext.createBufferSource();
        const noiseGain = this.audioContext.createGain();
        const noiseFilter = this.audioContext.createBiquadFilter();
        
        noiseSource.buffer = noiseBuffer;
        noiseFilter.type = 'bandpass';
        noiseFilter.frequency.value = 1000;
        noiseFilter.Q.value = 0.5;
        
        noiseGain.gain.setValueAtTime(0, now);
        noiseGain.gain.linearRampToValueAtTime(0.05, now + 0.1);
        noiseGain.gain.linearRampToValueAtTime(0, now + duration);
        
        noiseSource.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(this.audioContext.destination);
        
        noiseSource.start(now);
        noiseSource.stop(now + duration);
        
        // "Ding" final
        const ding = this.audioContext.createOscillator();
        const dingGain = this.audioContext.createGain();
        
        ding.type = 'sine';
        ding.frequency.setValueAtTime(880, now + duration - 0.1);
        
        dingGain.gain.setValueAtTime(0, now + duration - 0.1);
        dingGain.gain.linearRampToValueAtTime(0.2, now + duration - 0.05);
        dingGain.gain.exponentialRampToValueAtTime(0.01, now + duration + 0.3);
        
        ding.connect(dingGain);
        dingGain.connect(this.audioContext.destination);
        
        ding.start(now + duration - 0.1);
        ding.stop(now + duration + 0.3);
    }
    
    createNoiseBuffer(duration) {
        const bufferSize = this.audioContext.sampleRate * duration;
        const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const output = buffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }
        
        return buffer;
    }
}

// Initialiser le bouton ascenseur
window.addEventListener('DOMContentLoaded', () => {
    new ElevatorButton();
});



/* ================= SCROLL DOUX NAVIGATION ================= */
document.querySelectorAll('.navbar-fixed a').forEach(link => {
  link.addEventListener('click', function (e) {
    e.preventDefault();

    const targetId = this.getAttribute('href');
    const targetElement = document.querySelector(targetId);
    const navHeight = document.querySelector('.navbar-fixed').offsetHeight;

    if (targetElement) {
      const targetPosition =
        targetElement.getBoundingClientRect().top +
        window.pageYOffset -
        navHeight;

      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
      });
    }
  });
});

