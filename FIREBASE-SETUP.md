# Firebase Setup Guide for P2P Chat

## ⚠️ CRITICAL: Set Database Rules First!

Your Firebase Realtime Database MUST have open rules for the app to work.

1. Go to https://console.firebase.google.com/
2. Select your project: **selous-538bf**
3. Click **Realtime Database** from left menu
4. Click the **Rules** tab
5. Replace the rules with:

```json
{
  "rules": {
    ".read": true,
  ".write": true
  }
}
```

6. Click **Publish**

**Without this step, the app CANNOT create rooms or send signaling data!**

---

## 🚀 Step 1: Create Firebase Project

1. **Go to Firebase Console**
   - Visit: https://console.firebase.google.com/
   - Sign in with your Google account

2. **Create New Project**
   - Click "Add project"
   - Enter project name (e.g., "p2p-chat-app")
   - Click "Continue"
   - Disable Google Analytics (optional for privacy)
   - Click "Create project"

## 🔧 Step 2: Set Up Realtime Database

1. **Go to Database**
   - In your project dashboard, click "Realtime Database" from the left menu
   - Click "Create Database"

2. **Configure Database**
   - Choose location (select closest to your users)
   - Start in **test mode**:
     ```json
     {
       "rules": {
         ".read": true,
         ".write": true
       }
     }
     ```
   - Click "Enable"

## ⚙️ Step 3: Get Firebase Configuration

1. **Get Web App Config**
   - In project dashboard, click Web icon (</>)
   - Enter app name (e.g., "P2P Chat")
   - Click "Register app"
   - Copy the firebaseConfig object

2. **Your Config Will Look Like This:**
   ```javascript
   const firebaseConfig = {
     apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXX",
     authDomain: "your-project-id.firebaseapp.com",
     databaseURL: "https://your-project-id-default-rtdb.firebaseio.com",
     projectId: "your-project-id",
     storageBucket: "your-project-id.appspot.com",
     messagingSenderId: "123456789012",
     appId: "1:123456789012:web:abcdef123456789012345678"
   };
   ```

## 📝 Step 4: Update Your Configuration

1. **Edit firebase-config.js**
   - Open `firebase-config.js` file
   - Replace the placeholder config with your actual config

2. **Example Update:**
   ```javascript
   // BEFORE (placeholder)
   const firebaseConfig = {
       apiKey: "YOUR_API_KEY",
       authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
       // ... rest of placeholders
   };

   // AFTER (your actual config)
   const firebaseConfig = {
       apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXX",
       authDomain: "my-p2p-chat.firebaseapp.com",
       databaseURL: "https://my-p2p-chat-default-rtdb.firebaseio.com",
       projectId: "my-p2p-chat",
       storageBucket: "my-p2p-chat.appspot.com",
       messagingSenderId: "123456789012",
       appId: "1:123456789012:web:abcdef123456789012345678"
   };
   ```

## 🔒 Step 5: Set Up Security Rules (Important!)

For production use, update your database rules:

1. **Go to Realtime Database → Rules**
2. **Replace with secure rules:**
   ```json
   {
     "rules": {
       "rooms": {
         "$roomId": {
           ".read": "data.child('status').val() === 'waiting' || 
                     data.child('participants').hasChildren()",
           ".write": "!data.exists() || 
                    !data.child('status').exists() ||
                    data.child('status').val() === 'waiting'",
           "messages": {
             "$messageId": {
               ".read": "true",
               ".write": "auth !== null",
               ".validate": "newData.hasChildren(['type', 'sender', 'timestamp'])"
             }
           },
           "status": {
             ".read": "true",
             ".write": "true"
           }
         }
       }
     }
   }
   ```

## ✅ Step 6: Test Your Setup

1. **Open index.html** in your browser
2. **Create a room** - should work without errors
3. **Check browser console** (F12) for any Firebase errors
4. **Test joining** with the room code

## 🔍 Troubleshooting

### Common Issues:

**"Firebase not defined" Error:**
- Make sure you're using `https://` (not `file://`)
- Check that Firebase scripts are loaded in correct order

**Permission Denied Errors:**
- Check your database rules
- Make sure you're in test mode initially

**Connection Issues:**
- Verify your config values are correct
- Check that Realtime Database is enabled
- Ensure no typos in project ID

### Debug Tips:
```javascript
// Add to firebase-config.js for debugging
console.log('Firebase initialized:', firebase.apps.length > 0);
console.log('Database URL:', database.app.options.databaseURL);
```

## 🌐 Deployment Options

### Option 1: GitHub Pages (Free)
1. Push code to GitHub repository
2. Go to repository Settings → Pages
3. Select main branch and save
4. Your app will be available at `https://username.github.io/repo-name`

### Option 2: Netlify (Free)
1. Drag and drop your project folder to netlify.com
2. Get instant deployment URL

### Option 3: Vercel (Free)
1. Connect your GitHub repository
2. Automatic deployment on every push

## 📊 Firebase Free Tier Limits

- **Realtime Database**: 1GB stored, 10GB downloaded/month
- **Connections**: 100 simultaneous connections
- **More than enough** for P2P chat signaling!

## 🎯 Next Steps

Once Firebase is working:
1. Test P2P connections between different browsers
2. Test on mobile devices
3. Consider adding voice/video calling
4. Add file sharing for other formats

## 💡 Pro Tips

- **Use HTTPS** in production (required for WebRTC)
- **Monitor Firebase usage** in console
- **Set up alerts** for quota limits
- **Consider enabling Analytics** to track usage

---

**Need Help?** 
- Firebase Documentation: https://firebase.google.com/docs
- WebRTC Guide: https://webrtc.org/getting-started
- Check browser console for specific error messages
