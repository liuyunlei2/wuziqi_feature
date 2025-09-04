const GAME_CONFIG = {
    BOARD_SIZE: 15,
    CELL_SIZE: 30,
    CANVAS_SIZE: 450,
    STONE_RADIUS: 12,
    WIN_COUNT: 5,
    COLORS: {
        BOARD: '#deb887',
        LINE: '#8b4513',
        BLACK_STONE: '#000000',
        WHITE_STONE: '#ffffff',
        BLACK_SHADOW: 'rgba(0, 0, 0, 0.3)',
        WHITE_SHADOW: 'rgba(0, 0, 0, 0.2)',
        HIGHLIGHT: '#ff6b6b',
        GRID_POINT: '#8b4513'
    }
};

const PLAYER = {
    BLACK: 1,
    WHITE: 2
};

const GAME_STATE = {
    PLAYING: 'playing',
    BLACK_WIN: 'black_win',
    WHITE_WIN: 'white_win',
    DRAW: 'draw'
};

class GobangBoard {
    constructor() {
        this.board = [];
        this.initBoard();
    }

    initBoard() {
        this.board = Array(GAME_CONFIG.BOARD_SIZE).fill(null).map(() => 
            Array(GAME_CONFIG.BOARD_SIZE).fill(0)
        );
    }

    isValidPosition(row, col) {
        return row >= 0 && row < GAME_CONFIG.BOARD_SIZE && 
               col >= 0 && col < GAME_CONFIG.BOARD_SIZE;
    }

    isEmpty(row, col) {
        return this.isValidPosition(row, col) && this.board[row][col] === 0;
    }

    placeStone(row, col, player) {
        if (this.isEmpty(row, col)) {
            this.board[row][col] = player;
            return true;
        }
        return false;
    }

    removeStone(row, col) {
        if (this.isValidPosition(row, col)) {
            this.board[row][col] = 0;
            return true;
        }
        return false;
    }

    getStone(row, col) {
        return this.isValidPosition(row, col) ? this.board[row][col] : 0;
    }

    checkWin(row, col, player) {
        const directions = [
            [0, 1],   // 水平
            [1, 0],   // 垂直
            [1, 1],   // 对角线
            [1, -1]   // 反对角线
        ];

        for (const [dx, dy] of directions) {
            let count = 1;
            
            // 正方向计数
            for (let i = 1; i < GAME_CONFIG.WIN_COUNT; i++) {
                const newRow = row + dx * i;
                const newCol = col + dy * i;
                if (this.getStone(newRow, newCol) === player) {
                    count++;
                } else {
                    break;
                }
            }
            
            // 负方向计数
            for (let i = 1; i < GAME_CONFIG.WIN_COUNT; i++) {
                const newRow = row - dx * i;
                const newCol = col - dy * i;
                if (this.getStone(newRow, newCol) === player) {
                    count++;
                } else {
                    break;
                }
            }
            
            if (count >= GAME_CONFIG.WIN_COUNT) {
                return true;
            }
        }
        
        return false;
    }

    isFull() {
        for (let row = 0; row < GAME_CONFIG.BOARD_SIZE; row++) {
            for (let col = 0; col < GAME_CONFIG.BOARD_SIZE; col++) {
                if (this.board[row][col] === 0) {
                    return false;
                }
            }
        }
        return true;
    }

    clone() {
        const newBoard = new GobangBoard();
        newBoard.board = this.board.map(row => [...row]);
        return newBoard;
    }
}

class GameRenderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.setupCanvas();
    }

    setupCanvas() {
        const dpr = window.devicePixelRatio || 1;
        const rect = this.canvas.getBoundingClientRect();
        
        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;
        
        this.ctx.scale(dpr, dpr);
        this.ctx.imageSmoothingEnabled = true;
    }

    clear() {
        this.ctx.clearRect(0, 0, GAME_CONFIG.CANVAS_SIZE, GAME_CONFIG.CANVAS_SIZE);
        this.drawBoard();
    }

    drawBoard() {
        const ctx = this.ctx;
        const cellSize = GAME_CONFIG.CELL_SIZE;
        
        // 绘制背景
        ctx.fillStyle = GAME_CONFIG.COLORS.BOARD;
        ctx.fillRect(0, 0, GAME_CONFIG.CANVAS_SIZE, GAME_CONFIG.CANVAS_SIZE);
        
        // 绘制网格线
        ctx.strokeStyle = GAME_CONFIG.COLORS.LINE;
        ctx.lineWidth = 1;
        
        for (let i = 0; i < GAME_CONFIG.BOARD_SIZE; i++) {
            const pos = cellSize + i * cellSize;
            
            // 垂直线
            ctx.beginPath();
            ctx.moveTo(pos, cellSize);
            ctx.lineTo(pos, GAME_CONFIG.CANVAS_SIZE - cellSize);
            ctx.stroke();
            
            // 水平线
            ctx.beginPath();
            ctx.moveTo(cellSize, pos);
            ctx.lineTo(GAME_CONFIG.CANVAS_SIZE - cellSize, pos);
            ctx.stroke();
        }
        
        // 绘制天元和星位
        this.drawStarPoints();
    }

    drawStarPoints() {
        const ctx = this.ctx;
        const cellSize = GAME_CONFIG.CELL_SIZE;
        const starPoints = [
            [3, 3], [3, 11], [11, 3], [11, 11], [7, 7]  // 五子棋标准星位
        ];
        
        ctx.fillStyle = GAME_CONFIG.COLORS.GRID_POINT;
        
        starPoints.forEach(([row, col]) => {
            const x = cellSize + col * cellSize;
            const y = cellSize + row * cellSize;
            
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    drawStone(row, col, player, isLastMove = false) {
        const ctx = this.ctx;
        const cellSize = GAME_CONFIG.CELL_SIZE;
        const x = cellSize + col * cellSize;
        const y = cellSize + row * cellSize;
        const radius = GAME_CONFIG.STONE_RADIUS;
        
        // 绘制阴影
        ctx.beginPath();
        ctx.arc(x + 2, y + 2, radius, 0, Math.PI * 2);
        ctx.fillStyle = player === PLAYER.BLACK ? 
            GAME_CONFIG.COLORS.BLACK_SHADOW : GAME_CONFIG.COLORS.WHITE_SHADOW;
        ctx.fill();
        
        // 绘制棋子
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = player === PLAYER.BLACK ? 
            GAME_CONFIG.COLORS.BLACK_STONE : GAME_CONFIG.COLORS.WHITE_STONE;
        ctx.fill();
        
        // 绘制棋子边框
        ctx.strokeStyle = player === PLAYER.BLACK ? '#333' : '#ddd';
        ctx.lineWidth = 1;
        ctx.stroke();
        
        // 如果是最后一步，绘制标记
        if (isLastMove) {
            ctx.beginPath();
            ctx.arc(x, y, radius - 3, 0, Math.PI * 2);
            ctx.strokeStyle = GAME_CONFIG.COLORS.HIGHLIGHT;
            ctx.lineWidth = 2;
            ctx.stroke();
        }
        
        // 添加高光效果
        if (player === PLAYER.BLACK) {
            ctx.beginPath();
            ctx.arc(x - 3, y - 3, radius / 3, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.fill();
        }
    }

    drawBoard(board, lastMove = null) {
        this.clear();
        
        // 绘制所有棋子
        for (let row = 0; row < GAME_CONFIG.BOARD_SIZE; row++) {
            for (let col = 0; col < GAME_CONFIG.BOARD_SIZE; col++) {
                const player = board.getStone(row, col);
                if (player !== 0) {
                    const isLastMove = lastMove && 
                        lastMove.row === row && lastMove.col === col;
                    this.drawStone(row, col, player, isLastMove);
                }
            }
        }
    }
}

class GobangGame {
    constructor() {
        this.initializeElements();
        this.initializeGame();
        this.bindEvents();
        this.updateUI();
    }

    initializeElements() {
        this.canvas = document.getElementById('gameCanvas');
        this.playerIndicator = document.getElementById('playerIndicator');
        this.playerName = document.getElementById('playerName');
        this.undoBtn = document.getElementById('undoBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.moveCountElement = document.getElementById('moveCount');
        this.blackWinsElement = document.getElementById('blackWins');
        this.whiteWinsElement = document.getElementById('whiteWins');
        this.gameTimeElement = document.getElementById('gameTime');
        this.gameOverlay = document.getElementById('gameOverlay');
        this.overlayContent = document.getElementById('overlayContent');
        this.overlayTitle = document.getElementById('overlayTitle');
        this.overlayMessage = document.getElementById('overlayMessage');
        this.overlayResetBtn = document.getElementById('overlayResetBtn');
        this.placeSound = document.getElementById('placeSound');
    }

    initializeGame() {
        this.board = new GobangBoard();
        this.renderer = new GameRenderer(this.canvas);
        this.currentPlayer = PLAYER.BLACK;
        this.gameState = GAME_STATE.PLAYING;
        this.moveHistory = [];
        this.moveCount = 0;
        this.startTime = Date.now();
        this.gameTimer = null;
        this.lastMove = null;
        
        // 从localStorage加载统计数据
        this.loadGameStats();
        
        // 开始游戏计时
        this.startGameTimer();
        
        // 渲染初始棋盘
        this.renderer.drawBoard(this.board);
    }

    bindEvents() {
        this.canvas.addEventListener('click', (e) => this.handleCanvasClick(e));
        this.undoBtn.addEventListener('click', () => this.undoMove());
        this.resetBtn.addEventListener('click', () => this.resetGame());
        this.overlayResetBtn.addEventListener('click', () => this.resetGame());
        
        // 键盘快捷键
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        
        // 窗口大小改变
        window.addEventListener('resize', () => {
            this.renderer.setupCanvas();
            this.renderer.drawBoard(this.board, this.lastMove);
        });
    }

    handleCanvasClick(event) {
        if (this.gameState !== GAME_STATE.PLAYING) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        
        // 转换为棋盘坐标
        const col = Math.round((x - GAME_CONFIG.CELL_SIZE) / GAME_CONFIG.CELL_SIZE);
        const row = Math.round((y - GAME_CONFIG.CELL_SIZE) / GAME_CONFIG.CELL_SIZE);
        
        if (this.makeMove(row, col)) {
            this.playSound();
        }
    }

    handleKeyPress(event) {
        switch (event.code) {
            case 'KeyZ':
                if (event.ctrlKey) {
                    event.preventDefault();
                    this.undoMove();
                }
                break;
            case 'KeyR':
                if (event.ctrlKey) {
                    event.preventDefault();
                    this.resetGame();
                }
                break;
            case 'Escape':
                event.preventDefault();
                if (this.gameOverlay.classList.contains('show')) {
                    this.hideOverlay();
                }
                break;
        }
    }

    makeMove(row, col) {
        if (!this.board.isEmpty(row, col)) return false;
        
        // 保存移动历史
        const move = {
            row,
            col,
            player: this.currentPlayer,
            boardState: this.board.clone()
        };
        this.moveHistory.push(move);
        
        // 放置棋子
        this.board.placeStone(row, col, this.currentPlayer);
        this.lastMove = { row, col };
        this.moveCount++;
        
        // 检查游戏结束
        if (this.board.checkWin(row, col, this.currentPlayer)) {
            this.gameState = this.currentPlayer === PLAYER.BLACK ? 
                GAME_STATE.BLACK_WIN : GAME_STATE.WHITE_WIN;
            this.endGame();
        } else if (this.board.isFull()) {
            this.gameState = GAME_STATE.DRAW;
            this.endGame();
        } else {
            // 切换玩家
            this.currentPlayer = this.currentPlayer === PLAYER.BLACK ? 
                PLAYER.WHITE : PLAYER.BLACK;
        }
        
        // 更新界面
        this.renderer.drawBoard(this.board, this.lastMove);
        this.updateUI();
        
        return true;
    }

    undoMove() {
        if (this.moveHistory.length === 0 || this.gameState !== GAME_STATE.PLAYING) {
            return;
        }
        
        // 恢复上一步状态
        const lastMove = this.moveHistory.pop();
        this.board = lastMove.boardState;
        this.currentPlayer = lastMove.player;
        this.moveCount--;
        
        // 更新最后一步记录
        if (this.moveHistory.length > 0) {
            const prevMove = this.moveHistory[this.moveHistory.length - 1];
            this.lastMove = { row: prevMove.row, col: prevMove.col };
        } else {
            this.lastMove = null;
        }
        
        // 更新界面
        this.renderer.drawBoard(this.board, this.lastMove);
        this.updateUI();
    }

    resetGame() {
        this.stopGameTimer();
        this.initializeGame();
        this.hideOverlay();
        this.updateUI();
    }

    endGame() {
        this.stopGameTimer();
        
        // 更新胜利统计
        if (this.gameState === GAME_STATE.BLACK_WIN) {
            this.gameStats.blackWins++;
        } else if (this.gameState === GAME_STATE.WHITE_WIN) {
            this.gameStats.whiteWins++;
        }
        
        this.saveGameStats();
        
        // 显示游戏结束界面
        setTimeout(() => this.showGameOverScreen(), 1000);
    }

    showGameOverScreen() {
        let title, message, winnerClass;
        
        switch (this.gameState) {
            case GAME_STATE.BLACK_WIN:
                title = '黑棋获胜！';
                message = `恭喜！黑棋在第 ${this.moveCount} 步获得胜利`;
                winnerClass = 'winner-black';
                break;
            case GAME_STATE.WHITE_WIN:
                title = '白棋获胜！';
                message = `恭喜！白棋在第 ${this.moveCount} 步获得胜利`;
                winnerClass = 'winner-white';
                break;
            case GAME_STATE.DRAW:
                title = '平局';
                message = '棋盘已满，游戏平局！';
                winnerClass = '';
                break;
        }
        
        this.overlayTitle.textContent = title;
        this.overlayMessage.textContent = message;
        this.overlayTitle.className = `overlay-title ${winnerClass}`;
        
        this.showOverlay();
    }

    showOverlay() {
        this.gameOverlay.classList.add('show');
        setTimeout(() => {
            this.overlayContent.classList.add('show');
        }, 100);
    }

    hideOverlay() {
        this.overlayContent.classList.remove('show');
        setTimeout(() => {
            this.gameOverlay.classList.remove('show');
        }, 300);
    }

    startGameTimer() {
        this.gameTimer = setInterval(() => {
            this.updateGameTime();
        }, 1000);
    }

    stopGameTimer() {
        if (this.gameTimer) {
            clearInterval(this.gameTimer);
            this.gameTimer = null;
        }
    }

    updateGameTime() {
        const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
        const minutes = Math.floor(elapsed / 60);
        const seconds = elapsed % 60;
        this.gameTimeElement.textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    updateUI() {
        // 更新当前玩家指示器
        if (this.currentPlayer === PLAYER.BLACK) {
            this.playerIndicator.className = 'player-indicator player-black';
            this.playerIndicator.textContent = '●';
            this.playerName.textContent = '黑棋';
        } else {
            this.playerIndicator.className = 'player-indicator player-white';
            this.playerIndicator.textContent = '○';
            this.playerName.textContent = '白棋';
        }
        
        // 更新游戏信息
        this.moveCountElement.textContent = this.moveCount;
        this.blackWinsElement.textContent = this.gameStats.blackWins;
        this.whiteWinsElement.textContent = this.gameStats.whiteWins;
        
        // 更新按钮状态
        this.undoBtn.disabled = this.moveHistory.length === 0 || 
                                 this.gameState !== GAME_STATE.PLAYING;
        
        // 添加动画效果
        if (this.gameState !== GAME_STATE.PLAYING) {
            this.playerIndicator.parentElement.classList.add('animate-pulse');
        } else {
            this.playerIndicator.parentElement.classList.remove('animate-pulse');
        }
    }

    loadGameStats() {
        const saved = localStorage.getItem('gobangGameStats');
        this.gameStats = saved ? JSON.parse(saved) : {
            blackWins: 0,
            whiteWins: 0
        };
    }

    saveGameStats() {
        localStorage.setItem('gobangGameStats', JSON.stringify(this.gameStats));
    }

    playSound() {
        if (this.placeSound) {
            this.placeSound.currentTime = 0;
            this.placeSound.play().catch(e => {
                console.log('Audio play failed:', e);
            });
        }
    }
}

// 页面加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    window.gobangGame = new GobangGame();
});