import { createBrowserRouter, createRoutesFromElements, Route, redirect } from 'react-router-dom'

import RootLayout from '../layouts/RootLayout.jsx'
import Adminlayout from '../layouts/AdminLayout.jsx'
import UserLayout from '../layouts/UserLayout.jsx'
import LoginForm from '../components/Forms/LoginForm.jsx'
import Dashboard from '../components/Admin/Dashboard/Dashbaord.jsx'
import Tests from '../components/Admin/Tests/Tests.jsx'
import AddTestForm from '../components/Forms/Admin/AddTestForm.jsx'
import Packages from '../components/Admin/Packages/Packages.jsx'
import TestProfile from '../components/Admin/Tests/TestProfile.jsx'
import PacakgeProfile from '../components/Admin/Packages/PackageProfile.jsx'
import AddPackageForm from '../components/Forms/Admin/AddPackageForm.jsx'
import Home from '../components/Home/Home.jsx'
import AllTests from '../components/AllTest/AllTests.jsx'
import AllPackages from '../components/AllPackages/AllPackages.jsx'

import TestDetails from '../components/TestDetails/TestDetails.jsx'
import PackageDetails from '../components/PackageDetails/PackageDetails.jsx'
import SearchResults from '../components/SearchResults/SearchResults.jsx'
import CreatePackage from '../components/CreatePackage/CreatePackage.jsx'
import Cart from '../components/Cart/Cart.jsx'
import Checkout from '../components/Checkout/Checkout.jsx'
import CompleteProfile from '../components/User/Profile/CompleteProfile.jsx'
import ProfilePage from '../components/User/Profile/ProfilePage.jsx'

import RequireProfile from './RequireProfile.jsx'
import RequireAuth from './RequireAuth.jsx'

export const router = createBrowserRouter(
    createRoutesFromElements(
        <Route element={<RootLayout />}>

            <Route element={<RequireAuth />}>
                <Route path='/complete-profile' element={<CompleteProfile />} />
            </Route>

            {/* Outside RequireProfile, so the profile gate never remembers /login as the page to return to */}
            <Route path='/login' element={<LoginForm />} />
            <Route path='/signup' element={<LoginForm />} />

            <Route element={<RequireProfile />}>
                <Route
                    path='/'
                    element={<UserLayout />}
                >
                    <Route index element={<Home />} />
                    <Route path='tests' element={<AllTests />} />
                    <Route path='packages' element={<AllPackages />} />
                    <Route path='test/:name/:id' element={<TestDetails />} />
                    <Route path='package/:name/:id' element={<PackageDetails />} />
                    <Route path='search' element={<SearchResults />} />
                    <Route path='create-package' element={<CreatePackage />} />
                    <Route path='cart' element={<Cart />} />
                    <Route path='checkout' element={<Checkout />} />

                    <Route element={<RequireAuth />}>
                        <Route path='profile' element={<ProfilePage />} />
                    </Route>
                </Route>

                <Route element={<RequireAuth role="ADMIN" />}>
                    <Route
                        path='/admin'
                        element={<Adminlayout />}
                    >
                        <Route index loader={() => redirect('dashboard')} />
                        <Route path="dashboard" element={<Dashboard />} />
                        <Route path="tests" element={<Tests />} />
                        <Route path="packages" element={<Packages />} />
                        <Route path="tests/add" element={<AddTestForm />} />
                        <Route path="package/add" element={<AddPackageForm />} />
                        <Route path="tests/:id/:name" element={<TestProfile />} />
                        <Route path="packages/:id/:name" element={<PacakgeProfile />} />
                    </Route>
                </Route>
            </Route>

        </Route>
    )
)