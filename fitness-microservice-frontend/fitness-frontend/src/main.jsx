import ReactDOM from 'react-dom/client'
import { Provider } from 'react-redux'
import { AuthProvider } from 'react-oauth2-code-pkce'
import { CssBaseline, ThemeProvider } from '@mui/material'

import App from './App'
import { store } from './store/store'
import { authConfig } from './store/authConfig'
import theme from './theme'
import './index.css'

const root = ReactDOM.createRoot(document.getElementById('root'))

root.render(
  <AuthProvider authConfig={authConfig}>
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <App />
      </ThemeProvider>
    </Provider>
  </AuthProvider>
)
