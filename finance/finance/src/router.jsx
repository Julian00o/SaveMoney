import { createBrowserRouter } from "react-router-dom";
import Layout from './Components/Layout/Layout';
import Home from './Pages/Home';
import Info from './Pages/Info';
import Plans from './Pages/Plans';
import Statistics from './Pages/Statistics';
import Budgets from './Pages/Budgets';
import Analytics from './Pages/Analytics';
import Goals from './Pages/Goals';
import Reports from './Pages/Reports';
import Settings from './Pages/Settings';

const myRouter = createBrowserRouter([
    {
        path: "/",
        element: <Layout />,
        children: [
            {
                index: true,
                element: <Home />,
            },   
            {
                path: "statistics",
                element: <Statistics />,
            },
            {
                path: "analytics",
                element: <Analytics />,
            },
            {
                path: "plans",
                element: <Plans />,
            },
            {
                path: "goals",
                element: <Goals />,
            },
            {
                path: "budgets",
                element: <Budgets />,
            },
            {
                path: "reports",
                element: <Reports />,
            },
            {
                path: "info",
                element: <Info />,
            },
            {
                path: "settings",
                element: <Settings />,
            }
        ],
    },
]);

export default myRouter;