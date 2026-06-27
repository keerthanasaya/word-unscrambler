<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$startTime = microtime(true);

// Define file paths
$dictionaryFile = __DIR__ . '/words.txt';
$dictionaryUrl = 'https://raw.githubusercontent.com/first20hours/google-10000-english/master/google-10000-english-no-swears.txt';

// Check if dictionary file exists, if not download it
if (!file_exists($dictionaryFile)) {
    // Attempt to download the word list
    $context = stream_context_create([
        "http" => [
            "header" => "User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) WordUnscramblerAPI/1.0\r\n"
        ]
    ]);
    $wordsData = @file_get_contents($dictionaryUrl, false, $context);
    
    if ($wordsData === false) {
        // Fallback: create a basic word list if download fails
        $fallbackWords = [
            "apple", "banana", "orange", "lemon", "grape", "melon", "peach", "cherry", "berry", "plum",
            "computer", "keyboard", "mouse", "screen", "monitor", "laptop", "mobile", "phone", "tablet",
            "house", "window", "door", "table", "chair", "sofa", "bed", "kitchen", "room", "garden",
            "anagram", "jumble", "scramble", "unscramble", "meaning", "dictionary", "word", "letter",
            "omelette", "melt", "tome", "mote", "telo", "tool", "work", "game", "play", "code", "logic",
            "coffee", "tea", "water", "juice", "milk", "bread", "butter", "cheese", "pizza", "pasta"
        ];
        file_put_contents($dictionaryFile, implode("\n", $fallbackWords));
    } else {
        // Save the downloaded list
        file_put_contents($dictionaryFile, $wordsData);
    }
}

// Get input letters
$letters = '';
if (isset($_GET['letters'])) {
    $letters = $_GET['letters'];
} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    if (isset($input['letters'])) {
        $letters = $input['letters'];
    }
}

// Sanitize and clean input
$letters = preg_replace('/[^a-z]/', '', strtolower($letters));
$lettersLen = strlen($letters);

if ($lettersLen < 2) {
    http_response_code(400);
    echo json_encode([
        'status' => 'error',
        'message' => 'Please enter at least 2 letters.'
    ]);
    exit();
}

if ($lettersLen > 15) {
    http_response_code(400);
    echo json_encode([
        'status' => 'error',
        'message' => 'Input text is too long. Maximum 15 characters allowed.'
    ]);
    exit();
}

// Load words from dictionary file
$words = file($dictionaryFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
$words = array_map('trim', $words);
$words = array_map('strtolower', $words);
$words = array_unique($words);

// Pre-calculate input character frequencies
$inputCharFreq = count_chars($letters, 1);

// Initialize results array
$exactAnagrams = [];
$subAnagrams = [];

// Helper to check if we can form the word
foreach ($words as $word) {
    $wordLen = strlen($word);
    
    // Ignore words that are too short (less than 3 chars) or longer than input
    if ($wordLen < 3 || $wordLen > $lettersLen) {
        continue;
    }
    
    $wordCharFreq = count_chars($word, 1);
    
    $canForm = true;
    foreach ($wordCharFreq as $ascii => $count) {
        if (!isset($inputCharFreq[$ascii]) || $inputCharFreq[$ascii] < $count) {
            $canForm = false;
            break;
        }
    }
    
    if ($canForm) {
        if ($wordLen === $lettersLen) {
            $exactAnagrams[] = $word;
        } else {
            $subAnagrams[] = $word;
        }
    }
}

// Sort results by length (descending) and then alphabetically
usort($subAnagrams, function($a, $b) {
    $lenA = strlen($a);
    $lenB = strlen($b);
    if ($lenA === $lenB) {
        return strcmp($a, $b);
    }
    return $lenB - $lenA;
});

sort($exactAnagrams);

$endTime = microtime(true);
$executionTime = round(($endTime - $startTime) * 1000, 2); // in milliseconds

echo json_encode([
    'status' => 'success',
    'input' => $letters,
    'execution_time_ms' => $executionTime,
    'counts' => [
        'exact' => count($exactAnagrams),
        'subwords' => count($subAnagrams),
        'total' => count($exactAnagrams) + count($subAnagrams)
    ],
    'results' => [
        'exact' => $exactAnagrams,
        'subwords' => $subAnagrams
    ]
]);
