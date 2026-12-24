import 'vuetify/styles'
import './styles/mdi-subset.css'
import { createVuetify } from 'vuetify'

const lightTheme = {
  dark: false,
  colors: {
    primary: '#0F7CFF',
    'primary-darken-1': '#0066E5',
    secondary: '#00A6FF',
    'secondary-darken-1': '#0284C7',
    tertiary: '#F38020',
    success: '#10B981',
    warning: '#F59E0B',
    info: '#0EA5E9',
    error: '#EF4444',
    'error-darken-1': '#DC2626',
    surface: '#FFFFFF',
    'surface-variant': '#F1F5F9',
    'on-surface': '#0F172A',
    'on-surface-variant': '#475569',
    background: '#F8FAFC',
    'on-background': '#0F172A'
  }
}

const darkTheme = {
  dark: true,
  colors: {
    primary: '#3B93FF',
    'primary-darken-1': '#2563EB',
    secondary: '#38BDF8',
    'secondary-darken-1': '#0284C7',
    tertiary: '#FB923C',
    success: '#34D399',
    warning: '#FBBF24',
    info: '#38BDF8',
    error: '#F87171',
    'error-darken-1': '#DC2626',
    surface: '#111114',
    'surface-variant': '#18181B',
    'on-surface': '#F4F4F5',
    'on-surface-variant': '#A1A1AA',
    background: '#09090B',
    'on-background': '#F4F4F5'
  }
}

const vuetify = createVuetify({
  theme: {
    defaultTheme: 'lightTheme',
    themes: {
      lightTheme,
      darkTheme
    }
  },
  defaults: {
    VBtn: {
      rounded: 'lg',
      variant: 'flat'
    },
    VCard: {
      rounded: 'lg',
      elevation: 0
    },
    VTextField: {
      variant: 'outlined',
      density: 'comfortable',
      color: 'primary'
    },
    VSelect: {
      variant: 'outlined',
      density: 'comfortable',
      color: 'primary'
    },
    VChip: {
      rounded: 'lg'
    },
    VDialog: {
      maxWidth: 560
    },
    VAppBar: {
      flat: true
    }
  }
})

export default vuetify
