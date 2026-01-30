export const get_full_business_profile_population_query = {
    path: 'profile',
    populate: [{
        path: 'profilePicture',
        model: 'Media'
    }]
}

export const get_full_business_population_query = [
    {
        path: 'profile',
        populate: [{
            path: 'profilePicture',
            model: 'Media'
        }]
    },
    {
        path: 'profilePicture',
        model: 'Media'
    },
    {
        path: 'portfolioImages',
        model: 'Media'
    },
    {
        path: 'businessIdentificationDocument',
        model: 'Media'
    },
    {
        path: 'ownerPhotoID',
        model: 'Media'
    },
    {
        path: 'additionalBusinessLicense',
        model: 'Media'
    },
    {
        path: 'services',
        model: 'Services',
        populate: {
            path: 'icon',
            model: 'Media'
        }
    }
]
