# Classic Tetris Game

## Overview
A 2D game implementing classic Tetris gameplay with enhanced features including comprehensive score tracking, progressive speed increases, next shape preview, and special power-up blocks for added strategic depth. Fully optimized for mobile devices with responsive design and intuitive touch controls. Features optional Internet Identity authentication for enhanced user experience while maintaining full accessibility for guest players.

## Authentication System
- Optional Internet Identity login integration allowing users to authenticate with their Internet Identity
- Guest mode available - full gameplay accessible without any login requirement
- Clear login/logout options visible in the user interface at all times
- Users can switch between guest and authenticated modes seamlessly
- Authentication status clearly displayed in the interface
- All core gameplay features available to both guest and authenticated users

## User Profile Management
- Authenticated users can set and save a personal nickname
- Nickname entry interface available in user profile or settings section
- Nickname persists across logout/login sessions and app upgrades
- Nickname is stored on the backend for authenticated users
- Users can update their nickname at any time when logged in
- Principal ID is always displayed in the user profile for authenticated users
- When a logged-in user has not set a nickname, their Principal ID is displayed in a shortened form with the first 4 characters, then dots, then the last 4 characters (e.g., "abcd...wxyz") in the authentication status bar and throughout the game interface
- When a logged-in user has set a nickname, both the nickname and Principal ID are shown in the profile, with the nickname displayed in the authentication status bar
- In the User Profile Principal ID textbox, the full principal ID is always displayed without shortening

## Nickname Uniqueness System
- All nicknames must be unique across all users in the system
- Nickname uniqueness is enforced case-insensitively (e.g., "Player1" and "player1" are considered the same)
- When a user attempts to set or change their nickname, the backend checks if any other user already has that nickname
- If the nickname is already taken, the save operation is prevented and an appropriate error message is displayed to the user
- The error message clearly indicates that the nickname is already in use and prompts the user to choose a different one
- Users must select a different nickname before they can successfully save their profile changes
- The backend maintains a record of all taken nicknames to perform uniqueness validation

## Core Gameplay
- Classic Tetris mechanics with falling tetrominoes (7 standard block shapes: I, O, T, S, Z, J, L)
- 10x20 game grid where blocks fall from top to bottom
- Players can rotate, move left/right, and drop blocks faster
- Complete horizontal lines are cleared and award points
- Game ends when blocks reach the top of the grid
- Next shape preview shows the upcoming tetromino

## Automatic Block Movement System
- Tetrominoes automatically fall down exactly one grid line at regular timed intervals without requiring any player input
- Automatic downward movement occurs continuously throughout the game using a game loop timer
- The falling behavior is completely automatic - shapes move down one line at each interval
- Between each automatic downward movement, players can move pieces left/right and rotate them
- Player can trigger instant drop to make the piece fall immediately to the bottom
- Player can also manually move the piece down one line at a time while keeping automatic falling active
- Falling speed starts at a standard rate and increases progressively with difficulty levels

## Progressive Speed and Level System
- Game begins at difficulty level 1 with a standard falling speed
- Falling speed and difficulty level increase each time the player's score surpasses a multiple of 1000 points (1000, 2000, 3000, etc.)
- Difficulty level increments from 1 up to a maximum of 100
- Each speed increase corresponds to one level increase
- Speed increases provide escalating challenge as the game progresses
- Each speed level maintains playability while adding difficulty

## Next Shape Preview
- Display shows the next tetromino that will appear after the current falling piece
- Preview helps players plan their moves and strategy
- Next shape is randomly selected from the 7 standard tetromino types

## Scoring System
- Points are awarded for various gameplay actions including placing blocks, dropping pieces, and clearing lines
- Clearing multiple lines simultaneously awards bonus points
- Different actions provide different point values to reward skillful play
- Score tracking includes current score, high score, and lines cleared count
- High score persistence across game sessions
- Level progression system based on score milestones every 1000 points

## Special Power-Up Blocks
- Special colored blocks occasionally appear mixed within regular tetrominoes
- Power-ups activate when the special block is part of a cleared line
- Power-up types:
  - Line Bomb: Clears an additional random horizontal line
  - Column Clear: Removes all blocks from a random column
  - Slow Time: Temporarily reduces falling speed for easier positioning
- Visual indicators show active power-ups and their remaining duration
- Power-ups provide gameplay benefits but do not award additional points

## Score Persistence and User Data
- Guest players: High scores stored locally in browser storage
- Authenticated users: High scores, game statistics, and nickname saved to backend for persistence across devices
- Backend stores user-specific high scores, total games played, best performance metrics, and nickname for authenticated users
- Users can view their personal statistics and achievements when logged in
- Seamless transition between guest and authenticated modes without losing current session progress

## Score Saving System
- When a logged-in user completes a game, they are presented with an option to save their score to the backend
- Score saving is optional - users can choose whether or not to save each game score
- The save score option appears on the game over screen for authenticated users only
- Guest users do not have the option to save scores to the backend
- When saving a score, the backend stores the user's nickname if they have set one, or their shortened principal ID (first 4 characters, dots, last 4 characters) if no nickname is available
- Backend stores saved scores with the associated display name (nickname or shortened principal ID) and timestamp
- Users can save multiple scores over time, building a history of their gameplay sessions

## Leaderboard System
- Welcome screen displays a leaderboard titled "Leaderboard" showing the top 5 scores from all logged-in users who have saved their scores
- Leaderboard displays player names using their nickname if they have set one, or their shortened principal ID (first 4 characters, dots, last 4 characters) if no nickname is available
- Leaderboard shows scores in descending order from highest to lowest
- Backend maintains and retrieves leaderboard data for display on the welcome screen
- Leaderboard is visible to all users (both guest and authenticated) on the welcome screen
- Leaderboard updates dynamically when new scores are saved by users
- Display names on the leaderboard match exactly what was stored when the score was saved (nickname or shortened principal ID)
- All principal IDs displayed on the leaderboard are consistently formatted as shortened versions showing the first 4 characters, dots, and last 4 characters (e.g., "abcd...wxyz")

## Principal ID Display Format
- All shortened principal IDs throughout the application are displayed consistently in the format: first 4 characters, dots, last 4 characters (e.g., "abcd...wxyz")
- This format applies to all locations where shortened principal IDs are shown: authentication status bar, game window, leaderboard, and any other interface elements
- The User Profile Principal ID textbox always displays the full principal ID without shortening
- Consistent formatting ensures users can easily recognize their identity across all parts of the application
- The leaderboard specifically ensures all principal IDs without nicknames are displayed in the correct shortened format with exactly 4 characters at the beginning, dots, and exactly 4 characters at the end

## Version Display System
- Welcome screen displays the application version in Semantic Versioning format (major.minor.patch)
- Version starts at 2.4.80 and is displayed prominently on the welcome screen
- During development iterations, only the patch number (last number) is automatically incremented to match the draft version
- Major and minor version numbers are updated only when explicitly requested by the user
- Version number is stored and managed in the frontend application

## Game Start Counter System
- A persistent counter tracks the total number of times the "Start Game" button has been clicked
- Counter increments every time a user clicks "Start Game" regardless of whether they are logged in as a guest or authenticated user
- Counter value is stored persistently in the backend and shared across all users
- Welcome screen displays this counter as a visually appealing statistic labeled "Games Played" showing total games started across all users
- Counter display updates in real time immediately after each game start
- Counter provides a community-wide metric of total game activity

## Rules Display System
- Welcome screen includes a "Rules" button positioned in the most convenient location for user access
- Rules button opens a modal or section that explains the scoring system and point values for different gameplay actions
- Rules display covers how points are awarded for placing blocks, dropping pieces, clearing lines, and bonus points for multiple line clears
- Rules section provides clear information about the scoring mechanics to help players understand how to maximize their points
- Rules modal or section can be easily closed to return to the welcome screen

## Game State Management
- All game logic and state managed in the frontend
- Game state includes: current grid, active block, next block, current score, high score, active power-ups, lines cleared count, current speed level, current difficulty level
- Real-time game loop with automatic timing for block movement, user input handling, and power-up effects
- Automatic falling mechanism integrated into the game loop timer system
- Persistent storage for high scores and player statistics

## Mobile-Optimized User Interface
- Fully responsive design that adapts to mobile phone screen sizes and orientations
- Game grid automatically scales to fit mobile screens while maintaining playability
- Modern glassmorphic or neomorphic design with translucent backgrounds, soft shadows, and rounded corners for all menus and panels
- Sleek game board with subtle gradients and smooth animations throughout the interface
- Contemporary typography using modern fonts optimized for mobile readability
- White colored tetromino blocks (cubes) sized appropriately for mobile screens
- Next shape preview area positioned directly above or below the game board in mobile mode for a compact and user-friendly layout on small screens
- Comprehensive score display with glassmorphic panels: current score, high score, lines cleared, current difficulty level (1-100)
- Active power-ups indicator with visual effects and modern design treatment
- Authentication status indicator and login/logout buttons integrated into the interface design
- User nickname display when available for authenticated users, with shortened Principal ID (first 4 characters, dots, last 4 characters) fallback when no nickname is set
- Profile or settings section with nickname entry field for authenticated users and full Principal ID always visible in the Principal ID textbox
- Game over screen with modern styling, final score, lines cleared, high score comparison, and save score option for logged-in users
- Welcome screen with leaderboard display showing top scores from saved games, application version display, total games started counter, and rules button
- Statistics screen showing performance metrics with contemporary design
- Modern restart button with vibrant colors and hover effects
- Minimalistic or abstract background pattern that remains visually appealing but not distracting
- Consistent contemporary design language with vibrant colors and smooth hover effects for all interactive elements
- Mobile-first responsive layout that works seamlessly across different screen sizes

## Controls
### Desktop Controls
- Left/Right arrow keys for horizontal movement
- Up arrow for rotation - each key press rotates the piece exactly 90 degrees clockwise once
- Down arrow for soft drop (moves the piece down one line while keeping automatic falling active)
- Spacebar for hard drop (instant drop to bottom)
- Arrow down button in the "Move:" controls section that moves the current piece down by one line while keeping automatic falling active (soft drop)

### Mobile Touch Controls
- Touch control buttons optimized for mobile interaction and arranged from left to right as: Drop, Move Down, Move Left, Rotate, and Move Right
- Button layout specifically optimized for right-hand play with comfortable thumb access
- Drop button for hard drop (instant drop to bottom) positioned on the far left
- Move Down button for soft drop (moving the piece down one line while keeping automatic falling active) positioned second from left
- Move Left directional button positioned in the center-left
- Rotate button for piece rotation positioned center-right - each tap rotates the piece exactly 90 degrees clockwise once
- Move Right directional button positioned on the far right
- Touch controls positioned for easy thumb access and comfortable gameplay
- Visual feedback for all touch interactions with button press animations
- Touch controls sized appropriately for mobile screens to prevent accidental presses
- Intuitive control layout that doesn't obstruct the game view

## Rotation Logic
- Both keyboard and touch rotation controls work identically with consistent behavior
- Each rotation input (key press or button tap) rotates the active tetromino exactly 90 degrees clockwise
- The piece maintains its new orientation after rotation until the next rotation input
- Rotation is instantaneous and does not revert automatically
- Standard Tetris rotation rules apply with wall kicks when necessary to prevent invalid positions
- Each single rotation input produces exactly one 90-degree rotation, never 180 degrees
