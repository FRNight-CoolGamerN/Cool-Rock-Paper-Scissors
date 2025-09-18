const goButton = document.getElementById('go-button');
const playerInput = document.getElementById('player-input');
const opponentItemName = document.getElementById('opponent-item-name');
const opponentItemImage = document.getElementById('opponent-item-image');
const playerItemImage = document.getElementById('player-item-image');
const playerItemImageContainer = document.getElementById('player-item-image-container');
const resultMessage = document.getElementById('result-message');
const winScore = document.getElementById('win-score');
const opponentItemImageContainer = document.getElementById('opponent-item-image-container');

const API_KEY = 'AIzaSyC9j-AXvj0iwOzVc47M1UjRhpZJCpeaLqQ';
const PEXELS_API_KEY = 'X0ETtK0BylOQkcXrvDIp98X4nfiRXA5q0mGSipNz0dNUKi6tjxfjM6nJ'; // <-- REPLACE WITH YOUR PEXELS API KEY
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${API_KEY}`;
const PEXELS_API_URL = 'https://api.pexels.com/v1/search';


let wins = 0;
let opponentItem = 'Rock';

async function getWinner(playerItem, opponentItem) {
    const prompt = `You are the judge of a rock-paper-scissors style game. The current opponent's item is "${opponentItem}". The player has chosen "${playerItem}".

    Determine if the player's item beats the opponent's item.

    Respond with a JSON object with two keys: "result" and "reason".
    - "result" should be one of "win", "lose", or "tie".
    - "reason" should be a short, creative explanation for the result.

    Example for player "Paper" vs opponent "Rock":
    {
      "result": "win",
      "reason": "Paper covers Rock, rendering it useless."
    }

    Example for player "Scissors" vs opponent "Rock":
    {
      "result": "lose",
      "reason": "Rock smashes Scissors."
    }

    Now, determine the result for player's item "${playerItem}" against opponent's item "${opponentItem}".`;

    try {
        const response = await fetch(GEMINI_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }]
            })
        });
        const data = await response.json();
        // The response is often wrapped in markdown, so we need to clean it.
        const cleanedText = data.candidates[0].content.parts[0].text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(cleanedText);
    } catch (error) {
        console.error('Error with Gemini API:', error);
        resultMessage.textContent = 'The AI is tired. Please try again later.';
        return { result: 'error', reason: 'AI communication failed.' };
    }
}

async function getItemImage(item) {
    if (!PEXELS_API_KEY || PEXELS_API_KEY === 'YOUR_PEXELS_API_KEY') {
        console.warn("Pexels API key is not set. Using placeholder images.");
        return `https://source.unsplash.com/300x300/?${encodeURIComponent(item)}`;
    }

    try {
        const response = await fetch(`${PEXELS_API_URL}?query=${encodeURIComponent(item)}&per_page=1`, {
            headers: {
                Authorization: PEXELS_API_KEY
            }
        });
        const data = await response.json();
        if (data.photos && data.photos.length > 0) {
            return data.photos[0].src.medium;
        } else {
            return `https://source.unsplash.com/300x300/?${encodeURIComponent(item)}`; // Fallback
        }
    } catch (error) {
        console.error('Error fetching image from Pexels:', error);
        return `https://source.unsplash.com/300x300/?${encodeURIComponent(item)}`; // Fallback
    }
}


goButton.addEventListener('click', async () => {
    const playerItem = playerInput.value.trim();
    if (!playerItem) {
        resultMessage.textContent = 'Please enter an item.';
        return;
    }

    resultMessage.textContent = 'Thinking...';
    playerItemImageContainer.style.display = 'none';

    // Hand animation
    opponentItemImageContainer.classList.add('hand-animation');
    
    // A short delay to simulate the hand shake
    setTimeout(async () => {
        opponentItemImageContainer.classList.remove('hand-animation');

        const { result, reason } = await getWinner(playerItem, opponentItem);

        const playerImageSrc = await getItemImage(playerItem);
        playerItemImage.src = playerImageSrc;
        playerItemImageContainer.style.display = 'block';


        if (result === 'win') {
            wins++;
            winScore.textContent = wins;
            resultMessage.textContent = `You won! ${reason}`;
            opponentItem = playerItem; // The winner's item becomes the new opponent item
            opponentItemName.textContent = opponentItem;
            const newOpponentImageSrc = await getItemImage(opponentItem);
            opponentItemImage.src = newOpponentImageSrc;
        } else if (result === 'lose') {
            resultMessage.textContent = `You lost! ${reason}`;
        } else if (result === 'tie') {
            resultMessage.textContent = `It's a tie! ${reason}`;
        }

        playerInput.value = '';

    }, 1000); // 1 second animation
});

// Initial opponent image
getItemImage(opponentItem).then(src => {
    opponentItemImage.src = src;
});