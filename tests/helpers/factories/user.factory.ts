export const buildRegisterUser = (overwrites:Record<string,any>)=>{
    return {
        name:"testUser",
        username:"testUser",
        email:"testUser@mail.com",
        password:"12345678",
        ...overwrites
    }
}

export const buildLoginUser = (overwrites:Record<string,any>)=>{
    return {
        email:"testUser@mail.com",
        password:"12345678",
        ...overwrites
    }
}