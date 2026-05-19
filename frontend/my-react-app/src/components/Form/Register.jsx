import { useForm } from "react-hook-form"
import './Register.css'

function RegisterForm() {
    const { register, handleSubmit, formState: { errors}, watch } = useForm()

    const onSubmit = (data) => {
        console.log(data)
    }

    return (

        <form onSubmit={handleSubmit(onSubmit)} className="register-form">
            <h2>Let's Get Started!</h2>
            <div className="field first-name-field">
                <label htmlFor="first_name">First Name:</label>
                <input
                    id="first_name"
                    {...register("first_name", { required: "First name is required" })}
                />
                {errors.first_name && <p>{errors.first_name.message}</p>}
            </div>

            <div className="field last-name-field">
                <label htmlFor="last_name">Last Name:</label>
                <input
                    id="last_name"
                    {...register("last_name", { required: "Last name is required" })}
                />
                {errors.last_name && <p>{errors.last_name.message}</p>}
            </div>

            <div className="field email-field">
                <label htmlFor="email">Email:</label>
                <input
                    id="email"
                    {...register("email", { required: "Email is required", pattern: { value: /^\S+@\S+$/i, message: "Invalid email address" } })}
                />
                {errors.email && <p>{errors.email.message}</p>}
            </div>

            <div className="field username-password-fields">
                <label htmlFor="username">Username:</label>
                <input
                    id="username"
                    {...register("username", { required: "Username is required" })}
                />
                {errors.username && <p>{errors.username.message}</p>}
            </div>

            <div className="field username-password-fields">
                <label htmlFor="password">Password:</label>
                <input
                    type="password"
                    id="password"
                    {...register("password", { required: "Password is required", minLength: { value: 6, message: "Password must be at least 6 characters" } })}
                />
                {errors.password && <p>{errors.password.message}</p>}
            </div>
            <div className="field username-password-fields">
                <label htmlFor="confirm_password">Confirm Password:</label>
                <input
                    type="password"
                    id="confirm_password"
                    {...register("confirm_password", { required: "Please confirm your password" })}
                />
                {errors.confirm_password && <p>{errors.confirm_password.message}</p>}
                {watch("password") !== watch("confirm_password") && <p>Passwords do not match</p>}
            </div>

            <button type="submit">Sign Up</button>
        </form>
    )

}

export default RegisterForm