
import { QueryClientProvider } from '@tanstack/react-query';

import { Toaster } from "./components/ui/toaster";
import { queryClientInstance } from "./lib/query-client";
import { pagesConfig } from './pages.config';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import Layout from "./Layout";
import { useChatbot } from "./hooks/useChatbot";

const routes = pagesConfig;
const MainPage = routes[0]?.element || (() => null);

const LayoutWrapper = ({ children, currentPageName }) => Layout ?
  <Layout currentPageName={currentPageName}>{children}</Layout>
  : <>{children}</>;

function App() {
  const { chatReady } = useChatbot();

  return (
    <QueryClientProvider client={queryClientInstance}>
      <Router>
        <Routes>
          <Route path="/" element={
            <LayoutWrapper currentPageName="/">
              <MainPage />
            </LayoutWrapper>
          } />
          {routes.map(({ path, element: Page }) => (
            <Route
              key={path}
              path={`/${path}`}
              element={
                <LayoutWrapper currentPageName={path}>
                  <Page />
                </LayoutWrapper>
              }
            />
          ))}




          <Route path="*" element={<PageNotFound />} />
        </Routes>
      </Router>
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;